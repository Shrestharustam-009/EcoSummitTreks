import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getOptionalCustomer } from "@/lib/auth/guards";
import { bookingReference, clampTravellers } from "@/lib/booking";
import { parsePriceTiers, resolveTierPrice } from "@/lib/weather-locations";

class DepartureAvailabilityError extends Error {
  status: number;
  constructor(message: string, status = 409) {
    super(message);
    this.name = "DepartureAvailabilityError";
    this.status = status;
  }
}

const bookingSchema = z.object({
  tripSlug: z.string().min(1, "Trip slug is required"),
  departureId: z.string().optional().nullable(),
  departureDate: z.string().optional().nullable(),
  isCustomDate: z.boolean().optional().default(false),
  travellers: z.coerce.number().int().min(1).max(30),
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z.string().trim().max(40).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  sourcePage: z.string().trim().max(300).optional().nullable(),
  utmSource: z.string().trim().max(120).optional().nullable(),
  utmMedium: z.string().trim().max(120).optional().nullable(),
  utmCampaign: z.string().trim().max(120).optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = bookingSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid booking payload",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const trip = await prisma.trip.findFirst({
      where: { slug: data.tripSlug, isPublished: true },
    });

    if (!trip) {
      return NextResponse.json(
        { ok: false, error: "Selected expedition could not be found" },
        { status: 404 }
      );
    }

    const tiers = parsePriceTiers(trip.priceTiers);
    const maxGroupCap = Math.max(
      trip.groupMax,
      ...tiers.map((t) => t.maxGroup)
    );
    const travellers = clampTravellers(data.travellers, maxGroupCap);
    const emailNormalized = data.email.toLowerCase();

    let departureRecord = null;
    if (data.departureId) {
      departureRecord = await prisma.tripDeparture.findFirst({
        where: { id: data.departureId, tripId: trip.id },
      });
    }

    let resolvedDepartureDate: Date | null = null;
    if (departureRecord) {
      resolvedDepartureDate = departureRecord.startDate;
    } else if (data.departureDate) {
      const candidate = new Date(data.departureDate);
      if (!Number.isNaN(candidate.getTime())) {
        resolvedDepartureDate = candidate;
      }
    }

    const tierPricing = resolveTierPrice(trip.price, tiers, travellers);
    const pricePerPerson = departureRecord?.priceOverride ?? tierPricing.price;
    const totalAmount = pricePerPerson * travellers;

    const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
    const baseRef = bookingReference(
      trip.slug,
      resolvedDepartureDate ?? new Date()
    );
    const reference = `${baseRef}-${suffix}`;
    const loggedIn = await getOptionalCustomer();

    const result = await prisma.$transaction(async (tx) => {
      let lockedDeparture = departureRecord;
      if (departureRecord) {
        lockedDeparture = await tx.tripDeparture.findFirst({
          where: { id: departureRecord.id, tripId: trip.id },
        });
        if (!lockedDeparture) {
          throw new DepartureAvailabilityError(
            "Selected departure date is no longer available",
            404
          );
        }
        if (
          lockedDeparture.status === "SOLD_OUT" ||
          lockedDeparture.status === "CANCELLED"
        ) {
          throw new DepartureAvailabilityError(
            "This departure date is sold out or cancelled. Please choose another date.",
            409
          );
        }
        const spotsLeft = Math.max(
          lockedDeparture.seatsTotal - lockedDeparture.seatsBooked,
          0
        );
        if (travellers > spotsLeft) {
          throw new DepartureAvailabilityError(
            spotsLeft === 0
              ? "This departure date is now full. Please select another date."
              : `Only ${spotsLeft} ${spotsLeft === 1 ? "spot" : "spots"} remaining on this departure date.`,
            409
          );
        }
      }

      const existingCustomer = await tx.customer.findUnique({
        where: { email: emailNormalized },
      });

      const isProtectedAccount =
        Boolean(existingCustomer?.passwordHash) &&
        loggedIn?.customer.id !== existingCustomer?.id;

      const customer = existingCustomer
        ? isProtectedAccount
          ? existingCustomer
          : await tx.customer.update({
              where: { id: existingCustomer.id },
              data: {
                fullName: data.name,
                phone: data.phone || existingCustomer.phone,
              },
            })
        : await tx.customer.create({
            data: {
              fullName: data.name,
              email: emailNormalized,
              phone: data.phone || null,
              source: "booking-panel",
            },
          });

      const booking = await tx.booking.create({
        data: {
          reference,
          tripId: trip.id,
          tripSlug: trip.slug,
          tripName: trip.name,
          departureId: lockedDeparture?.id ?? null,
          departureDate: resolvedDepartureDate,
          isCustomDate: Boolean(data.isCustomDate || !lockedDeparture),
          travellers,
          pricePerPerson,
          totalAmount,
          currency: "NPR",
          status: "PENDING",
          paymentStatus: "UNPAID",
          customerId: customer.id,
          customerName: data.name,
          customerEmail: emailNormalized,
          customerPhone: data.phone || null,
          specialNotes: data.notes || null,
          sourcePage: data.sourcePage || `/destinations/${trip.slug}`,
          utmSource: data.utmSource || null,
          utmMedium: data.utmMedium || null,
          utmCampaign: data.utmCampaign || null,
        },
      });

      if (lockedDeparture) {
        const nextSeatsBooked = lockedDeparture.seatsBooked + travellers;
        const remaining = lockedDeparture.seatsTotal - nextSeatsBooked;
        const nextStatus =
          remaining <= 0
            ? "SOLD_OUT"
            : remaining <= 2 && lockedDeparture.status === "OPEN"
            ? "LIMITED"
            : lockedDeparture.status;

        await tx.tripDeparture.update({
          where: { id: lockedDeparture.id },
          data: {
            seatsBooked: nextSeatsBooked,
            status: nextStatus,
          },
        });
      }

      await tx.leadActivity.create({
        data: {
          type: "NOTE",
          content: `New booking request ${reference} for ${trip.name} (${travellers} ${
            travellers === 1 ? "traveller" : "travellers"
          }, NPR ${totalAmount.toLocaleString("en-US")}).`,
          bookingId: booking.id,
          customerId: customer.id,
        },
      });

      return booking;
    });

    if (departureRecord) {
      revalidateTag("trips", { expire: 0 });
      revalidatePath(`/destinations/${trip.slug}`);
    }

    return NextResponse.json(
      {
        ok: true,
        reference: result.reference,
        bookingId: result.id,
        totalAmount: result.totalAmount,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof DepartureAvailabilityError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: err.status }
      );
    }
    console.error("POST /api/bookings error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create booking request right now" },
      { status: 500 }
    );
  }
}

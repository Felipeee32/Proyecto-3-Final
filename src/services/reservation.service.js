import { Op } from "sequelize";
import { sequelize, Reservation, Room } from "../models/index.js";
import { HttpError, notFound } from "../utils/httpError.js";
import { calculateTotal, normalizeExtras, validateDateRange } from "./reservationRules.js";

export async function listReservations(query = {}) {
  const where = {};
  if (query.status) where.status = query.status;
  if (query.search) {
    where[Op.or] = [
      { guestName: { [Op.like]: `%${query.search}%` } },
      { guestEmail: { [Op.like]: `%${query.search}%` } }
    ];
  }

  return Reservation.findAll({
    where,
    include: [{ model: Room, as: "room" }],
    order: [["checkIn", "ASC"]]
  });
}

export async function getReservation(id) {
  const reservation = await Reservation.findByPk(id, { include: [{ model: Room, as: "room" }] });
  if (!reservation) throw notFound("Reserva");
  return reservation;
}

export async function createReservation(payload) {
  return sequelize.transaction(async (transaction) => {
    const data = await normalizeReservation(payload, null, transaction);
    return Reservation.create(data, { transaction });
  });
}

export async function updateReservation(id, payload) {
  return sequelize.transaction(async (transaction) => {
    const reservation = await Reservation.findByPk(id, { transaction });
    if (!reservation) throw notFound("Reserva");
    const data = await normalizeReservation({ ...reservation.toJSON(), ...payload }, id, transaction);
    await reservation.update(data, { transaction });
    return getReservation(id);
  });
}

export async function deleteReservation(id) {
  const deleted = await Reservation.destroy({ where: { id } });
  if (!deleted) throw notFound("Reserva");
}

async function normalizeReservation(payload, currentId = null, transaction = null) {
  const checkIn = payload.checkIn;
  const checkOut = payload.checkOut;
  const roomId = Number(payload.roomId);
  const guests = Number(payload.guests || 1);

  validateDateRange(checkIn, checkOut);

  if (!roomId || !payload.guestName || !payload.guestEmail) {
    throw new HttpError(400, "Habitacion, huesped, email y fechas son requeridos", "RESERVATION_REQUIRED_FIELDS");
  }

  const room = await Room.findByPk(roomId, { transaction });
  if (!room) throw notFound("Habitacion");

  if (room.status !== "available" || room.cleaningStatus !== "clean") {
    throw new HttpError(409, "La habitacion no esta operativa para reservar", "ROOM_NOT_AVAILABLE");
  }

  if (guests > room.capacity) {
    throw new HttpError(422, "La cantidad de huespedes supera la capacidad de la habitacion", "ROOM_CAPACITY_EXCEEDED");
  }

  const overlapWhere = {
    roomId,
    status: "active",
    checkIn: { [Op.lt]: checkOut },
    checkOut: { [Op.gt]: checkIn }
  };
  if (currentId) overlapWhere.id = { [Op.ne]: currentId };

  const overlap = await Reservation.findOne({ where: overlapWhere, transaction });
  if (overlap) {
    throw new HttpError(409, "Ya existe una reserva activa para esa habitacion en el rango seleccionado", "RESERVATION_OVERLAP");
  }

  const extras = normalizeExtras(payload.extras || JSON.parse(payload.extrasJson || "[]"));
  const pricing = calculateTotal({ basePrice: room.basePrice, checkIn, checkOut, extras });

  return {
    roomId,
    guestName: payload.guestName,
    guestEmail: payload.guestEmail,
    checkIn,
    checkOut,
    guests,
    status: payload.status || "active",
    extrasJson: JSON.stringify(extras),
    totalPrice: pricing.totalPrice,
    notes: payload.notes || null
  };
}

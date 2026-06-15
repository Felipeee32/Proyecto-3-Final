import { Op } from "sequelize";
import { Room, Reservation } from "../models/index.js";
import { HttpError, notFound } from "../utils/httpError.js";
import { dateRangesOverlap, validateDateRange } from "./reservationRules.js";

export async function listRooms(query = {}) {
  const where = {};
  if (query.search) {
    where[Op.or] = [
      { number: { [Op.like]: `%${query.search}%` } },
      { type: { [Op.like]: `%${query.search}%` } }
    ];
  }
  if (query.status) where.status = query.status;

  return Room.findAll({ where, order: [["number", "ASC"]] });
}

export async function getRoom(id) {
  const room = await Room.findByPk(id);
  if (!room) throw notFound("Habitacion");
  return room;
}

export async function createRoom(payload) {
  return Room.create(normalizeRoom(payload));
}

export async function updateRoom(id, payload) {
  const room = await getRoom(id);
  await room.update(normalizeRoom(payload, true));
  return room;
}

export async function deleteRoom(id) {
  const activeReservations = await Reservation.count({ where: { roomId: id, status: "active" } });
  if (activeReservations > 0) {
    throw new HttpError(409, "No se puede eliminar una habitacion con reservas activas", "ROOM_HAS_RESERVATIONS");
  }

  const deleted = await Room.destroy({ where: { id } });
  if (!deleted) throw notFound("Habitacion");
}

export async function findAvailableRooms({ checkIn, checkOut, guests }) {
  validateDateRange(checkIn, checkOut);

  const rooms = await Room.findAll({
    where: {
      status: "available",
      cleaningStatus: "clean",
      capacity: { [Op.gte]: Number(guests || 1) }
    },
    include: [{ model: Reservation, as: "reservations", required: false, where: { status: "active" } }],
    order: [["basePrice", "ASC"]]
  });

  return rooms.filter((room) =>
    room.reservations.every((reservation) => !dateRangesOverlap(checkIn, checkOut, reservation.checkIn, reservation.checkOut))
  );
}

function normalizeRoom(payload, partial = false) {
  const data = {
    number: payload.number,
    type: payload.type,
    capacity: payload.capacity === undefined || payload.capacity === "" ? undefined : Number(payload.capacity),
    basePrice: payload.basePrice === undefined || payload.basePrice === "" ? undefined : Number(payload.basePrice),
    floor: payload.floor === undefined || payload.floor === "" ? undefined : Number(payload.floor),
    status: payload.status || "available",
    cleaningStatus: payload.cleaningStatus || "clean"
  };

  if (!partial && (!data.number || !data.type || !data.capacity || !data.basePrice)) {
    throw new HttpError(400, "Numero, tipo, capacidad y precio base son requeridos", "ROOM_REQUIRED_FIELDS");
  }

  if (data.capacity !== undefined && data.capacity < 1) {
    throw new HttpError(422, "La capacidad debe ser mayor a cero", "ROOM_INVALID_CAPACITY");
  }

  if (data.basePrice !== undefined && data.basePrice < 1) {
    throw new HttpError(422, "El precio base debe ser mayor a cero", "ROOM_INVALID_PRICE");
  }

  return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined && value !== null && value !== ""));
}

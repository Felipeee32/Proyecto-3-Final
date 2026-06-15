import { Op } from "sequelize";
import { Reservation, Room } from "../models/index.js";

export async function dashboardReport() {
  const today = new Date().toISOString().slice(0, 10);
  const rooms = await Room.findAll({ order: [["number", "ASC"]] });
  const activeReservations = await Reservation.findAll({
    where: {
      status: "active",
      checkIn: { [Op.lte]: today },
      checkOut: { [Op.gt]: today }
    },
    include: [{ model: Room, as: "room" }]
  });

  const occupiedRoomIds = new Set(activeReservations.map((reservation) => reservation.roomId));
  const monthlyRevenue = await Reservation.sum("totalPrice", {
    where: {
      status: { [Op.ne]: "cancelled" },
      checkIn: { [Op.gte]: today.slice(0, 8) + "01" }
    }
  });

  return {
    date: today,
    totalRooms: rooms.length,
    occupiedRooms: occupiedRoomIds.size,
    availableRooms: rooms.filter((room) => room.status === "available" && room.cleaningStatus === "clean").length - occupiedRoomIds.size,
    activeReservations: activeReservations.length,
    monthlyRevenue: monthlyRevenue || 0,
    rooms: rooms.map((room) => ({
      id: room.id,
      number: room.number,
      type: room.type,
      status: room.status,
      cleaningStatus: room.cleaningStatus,
      occupiedToday: occupiedRoomIds.has(room.id)
    }))
  };
}

import { createRoom, deleteRoom, findAvailableRooms, getRoom, listRooms, updateRoom } from "../services/room.service.js";

export async function index(req, res, next) {
  try {
    res.json(await listRooms(req.query));
  } catch (error) {
    next(error);
  }
}

export async function show(req, res, next) {
  try {
    res.json(await getRoom(req.params.id));
  } catch (error) {
    next(error);
  }
}

export async function store(req, res, next) {
  try {
    const room = await createRoom(req.body);
    res.status(201).json(room);
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    res.json(await updateRoom(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
}

export async function destroy(req, res, next) {
  try {
    await deleteRoom(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function availability(req, res, next) {
  try {
    const rooms = await findAvailableRooms(req.query);
    res.json(rooms);
  } catch (error) {
    next(error);
  }
}

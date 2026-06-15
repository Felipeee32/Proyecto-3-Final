import {
  createReservation,
  deleteReservation,
  getReservation,
  listReservations,
  updateReservation
} from "../services/reservation.service.js";

export async function index(req, res, next) {
  try {
    res.json(await listReservations(req.query));
  } catch (error) {
    next(error);
  }
}

export async function show(req, res, next) {
  try {
    res.json(await getReservation(req.params.id));
  } catch (error) {
    next(error);
  }
}

export async function store(req, res, next) {
  try {
    const reservation = await createReservation(req.body);
    res.status(201).json(reservation);
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    res.json(await updateReservation(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
}

export async function destroy(req, res, next) {
  try {
    await deleteReservation(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

import mongoose from "mongoose";
import { TicketRepository } from "../repositories/tickets.repository.js";
import { EventRepository } from "../repositories/events.repository.js";
import { MailService } from "./mail.services.js";
import { generateTicketCode } from "../utils/ticketCode.js";

const createServiceError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const eventRepository = new EventRepository();
export class TicketsService {
  static create = async (eventId, body, user) => {
    if (!mongoose.isValidObjectId(eventId)) {
      throw createServiceError("Evento no encontrado", 404);
    }

    const { quantity = 1 } = body ?? {};
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw createServiceError(
        "La cantidad debe ser un numero entero mayor a 0",
        400,
      );
    }
    const event = await eventRepository.getEventById(eventId);
    if (!event) {
      throw createServiceError("Evento no encontrado", 404);  
    }

    if (event.status !== "published") {
      throw createServiceError(
        "El evento no esta disponible para inscripciones",
        400,
      );
    }

    if (event.date <= new Date()) {
      throw createServiceError("El evento ya comenzo o finalizo", 400);
    }

    const existingTicket = await TicketRepository.findOne({
      user: user._id,
      event: event._id,
      status: { $in: ["confirmed", "pending"] },
    });
    if (existingTicket) {
      throw createServiceError(
        "Ya tenes una inscripcion activa para este evento",
        409);
    }

    // Sumamos lugares reservados, no la cantidad de documentos.
    const reserved = await TicketRepository.countReserved(event._id);
    const available = event.capacity - reserved;

    if (quantity > available) {
      throw createServiceError("No hay cupos suficientes disponibles", 400);
    }
    const ticket = await TicketRepository.create({
      user: user._id,
      events: event._id,
      quantity,
      reservationCode: generateTicketCode(),
      status: "confirmed",
    });

    try {
      await MailService.sendTicketConfirmationEmail({
        to: user.email,
        userName: user.first_name,
        eventTitle: event.title,
        ticketCode: ticket.reservationCode,
      });
    } catch (error) {
      console.error(
        "No se pudo enviar el email de confirmacion:",
        error.message,
      );
    }

    return ticket;
  };

  static getMyTickets = async (user) => {
    return await TicketRepository.findByUser(user._id.toString());
  };

  static getByEvent = async (eventId, user) => {
    if (!mongoose.isValidObjectId(eventId)) {
      throw createServiceError("Id de evento invalido", 400);
    }
    const event = await eventRepository.getEventById(eventId);
    if (!event) {
      throw createServiceError("Evento no encontrado", 404);
    }

    if (
      user.role !== "admin" &&
      (user.role !== "organizer" ||
        String(event.createdBy) !== String(user._id))
    ) {
      throw createServiceError(
        "No tenes permisos para ver los tickets de este evento",
        403,
      );
    }

    return await TicketRepository.findByEvent(event._id);
  };

  static getByEventTicket = async (eventId) => {
    if (!mongoose.isValidObjectId(eventId)) {
      throw createServiceError("Id de evento invalido", 400);
    }
    const event = await eventRepository.getEventById(eventId);
    if (!event) {
      throw createServiceError("Evento no encontrado", 404);
    }
    return await TicketRepository.findByEventTicket(eventId);
  };

  static cancel = async (ticketId, user) => {
    if (!mongoose.isValidObjectId(ticketId)) {
      throw createServiceError("Id de ticket invalido", 400);
    }
    const ticket = await TicketRepository.findById(ticketId);
    //console.log("services ", ticket )
    if (!ticket) {
      throw createServiceError("Ticket no encontrado", 404);
    }
    if (String(ticket.user) !== String(user._id) && user.role !== "admin") {
      throw createServiceError(
        "No tenes permisos para cancelar este ticket",
        403,
      );
    }
    if (ticket.status === "cancelled") {
      throw createServiceError("El ticket ya esta cancelado", 400);
    }
    const eventId = ticket.events;
    const event = await eventRepository.getEventById(ticket.events);
    if (!event) {
      throw createServiceError("Evento no encontrado", 404);
    }
    if (event.status === "finished" || event.date <= new Date()) {
      throw createServiceError(
        "No se puede cancelar una inscripcion de un evento iniciado o finalizado",
        400,
      );
    }
    const cancelledTicket = await TicketRepository.cancelById(ticket._id);
    if (!cancelledTicket) {
      throw createServiceError("El ticket ya esta cancelado", 400);
    }
    // Agregar el envio de email para evento cancelado.
    return cancelledTicket;
  };
}
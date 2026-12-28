import { TicketsDAO } from '../dao/tickets.dao.js';

export class TicketRepository {
  static findById = async (id) => {
    return await TicketsDAO.findById(id);
  };

  static findOne = async (filter) => {
    return await TicketsDAO.findOne(filter);
  };

  static create = async (ticketData) => {
    return await TicketsDAO.create(ticketData);
  };

  static findByUser = async (userId) => {
    return await TicketsDAO.findByUser(userId);
  };

  static findByEvent = async (eventId) => {
    return await TicketsDAO.findByEvent(eventId);
  };

  static findByEventTicket = async (eventId) => {
    return await TicketsDAO.findByEventTicket(eventId);
  };

  static countReserved = async (eventId) => {
    return await TicketsDAO.countReserved(eventId);
  };

  static cancelById = async (id) => {
    return await TicketsDAO.cancelById(id);
  };
}
import { Router } from "express";
import { passportAuth } from "../middlewares/passport.middleware.js";
import { TicketsController } from "../controllers/tickets.controller.js";

const router = Router();

router.get("/my-tickets",
  passportAuth("current"),
  TicketsController.getMyTickets,
);
router.patch("/:tid/cancel", passportAuth("current"), TicketsController.cancel);

export default router;

/*
✅POST /api/events/:eid/tickets autenticado
✅GET /api/tickets/my-tickets autenticado (propios)
GET /api/events/:eid/tickets organizer (propios eventos) o admin
✅PATCH /api/tickets/:tid/cancel dueño del ticket o admin
*/
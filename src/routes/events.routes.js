
import { Router } from 'express';
import { getAllEvent, createEvent, updateEvent, getEventById, patchEvent} from '../controllers/events.controller.js';
import { TicketsController} from '../controllers/tickets.controller.js'; 
import { passportAuth } from '../middlewares/passport.middleware.js';
import { authorizeRoles, authorizeEventOwnerOrAdmin} from '../middlewares/authorize.middlewares.js';

const router = Router();


router.post('/', passportAuth (  //agregar eventos: pueden hacerlo admin y organizer
  'current', {
    session: false
  }), 
  authorizeRoles('admin', 'organizer'),
  createEvent
  );

router.get('/', passportAuth (  //consultar eventos: pueden hacerlo los 3 roles
  'current', {
    session: false
  }), 
  authorizeRoles('admin', 'user', 'organizer'),
  getAllEvent
)

router.get('/:eventId', passportAuth (  //consultar evento específico: pueden hacerlo los 3 roles
  'current', {
    session: false
  }), 
  authorizeRoles('admin', 'user', 'organizer'),
  getEventById
)


router.put( '/:eventId', passportAuth(  //actualizar eventos: pueden hacerlo admin y organizer, el organizer solo puede actualizar sus propios eventos
  'current', {
    session: false
  }),
  authorizeRoles('admin', 'organizer'),
  authorizeEventOwnerOrAdmin, updateEvent
);

router.patch( '/:eventId/status', passportAuth(  //actualizar el status a cancelled: pueden hacerlo admin y organizer,  el organizer solo puede actualizar sus propios eventos
  'current', {
    session: false
  }),
  authorizeRoles('admin', 'organizer'),
  authorizeEventOwnerOrAdmin, patchEvent
);

router.post("/:eid/tickets", passportAuth("current"), TicketsController.create); //crear ticket para un evento específico: pueden hacerlo los 3 roles

router.get("/:eid/tickets", passportAuth("current"), authorizeRoles('admin', 'organizer'), TicketsController.getByEventTicket);


export default router;



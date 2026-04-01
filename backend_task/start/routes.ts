import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

const AuthController = ()=> import('#controllers/auth_controller')
const EventController = ()=> import('#controllers/events_controller')
const PaymentController = ()=> import('#controllers/payments_controller')
const TicketController = ()=> import('#controllers/tickets_controller')
const UserController = ()=> import('#controllers/user_controller')

router.group(()=>{
  router.post('/login/',[AuthController,'login']).as('login');
  router.post('/logout', [AuthController,'logout']).as('logout')
  router.post('/signup/',[AuthController,'signup']).as('signup');
  
})

router.group(()=>{
  router.get('/users/role?',[UserController,'userList']).as('user.get');
  router.get('/events',[EventController,'getEvents']).as('event.get');
  router.get('/tickets', [TicketController, 'index']).as('tickets.get')
  router.get('/api/tickets/:id/download', [TicketController, 'download']).as('ticketDownload.get')
  router.post('/events/:id/book', [TicketController, 'bookTicket']).as('bookTicket')
  router.post('/event/create',[EventController,'createEvent']).as('event.create');
  router.patch('/event/:id',[EventController,'editEvent']).as('event.update')
  router.delete('/event/:id',[EventController,'deleteEvent']).as('event.delete')
}).use(middleware.jwtAuth())

router.group(() => {
  router.get('/admin/analytics', [PaymentController, 'getAnalytics'])
  router.post('/tickets/validate', [TicketController, 'validateTicket'])
  router.get('/profile',[AuthController,'profile']).as('profile')
}).use(middleware.jwtAuth())


// router.get('/tickets/download/:filename', async ({ params, response }) => {
  //   const filePath = path.join(app.tmpPath(), params.filename)
  //   return response.download(filePath)
  // }).use(middleware.jwtAuth())
  
// router.get('events/test-email', async () => {
  //   const user = new User()
  //   user.email = 'test@example.com'
    
  //   const event = new Event()
  //   event.title = 'Test Melinia 2k26'
    
  //   const ticketCode = 'ABC-123-XYZ'
  
  //   await mail.send(new TicketNotification(user, event, ticketCode))
    
  //   return 'Check your Mailtrap Inbox!'
  // }).use(middleware.jwtAuth())
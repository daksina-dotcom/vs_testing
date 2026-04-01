import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
export default class UserController {
    async userList({request,response}:HttpContext){
        const data = request.input('role')
        const query = User.query()
        try{

            if(data){
                query.where('role',data)
            }
    
            const users = await query.orderBy('full_name')
            return response.ok(users)
        }catch(e){
            throw e
        }
    }
}
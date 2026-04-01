import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.string('full_name').notNullable()
      table.string('email').notNullable().unique()
      table.string('password',255).notNullable()
      table.enum('role',['admin','organiser','participant']).defaultTo('participant')
      table.timestamp('created_at',{useTz:true})
      table.timestamp('updated_at',{useTz:true})
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
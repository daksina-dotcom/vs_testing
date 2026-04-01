import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'events'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.string('title').notNullable()
      table.string('description')
      table.integer('capacity').notNullable()
      table.decimal('price',10,2).notNullable()
      table.dateTime('date').notNullable()
      table.timestamp('created_at',{useTz:true})
      table.timestamp('updated_at',{useTz:true})
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
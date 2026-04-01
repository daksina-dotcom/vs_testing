// app/services/pdf_service.ts
import PDFDocument from 'pdfkit'
import QRCode from 'qrcode'
import Ticket from '#models/ticket'
import Event from '#models/event'

export default class PdfService {
  public static async generateTicketBuffer(ticket: Ticket, event: Event, quantity: number = 1): Promise<Buffer> {
    return new Promise(async (resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A6', margin: 30 })
        const chunks: Buffer[] = []

        // Collect the PDF data chunks into an array instead of writing to a file
        doc.on('data', (chunk) => chunks.push(chunk))
        doc.on('end', () => resolve(Buffer.concat(chunks)))
        doc.on('error', (err) => reject(err))

        // --- PDF Content (Your existing design) ---
        doc.fillColor('#6da3a1').fontSize(16).text('MELINIA 2k26', { align: 'center' })
        doc.moveDown(0.5)

        doc.fillColor('black').fontSize(12).text(`Event: ${event.title}`)
        doc.fontSize(10).text(`Date: ${event.date.toFormat('ff')}`)

        doc.text(`Price: Rs. ${event.price}`)
        
        doc.moveDown(0.5)
        doc.font('Helvetica-Bold').text(`Total Tickets: ${quantity}`)
        doc.text(`Total Paid: Rs. ${event.price * quantity}`)
        doc.moveDown()

        // Generate QR
        const qrDataURL = await QRCode.toDataURL(ticket.ticketCode)
        doc.image(qrDataURL, doc.page.width / 2 - 50, doc.y, { fit: [100, 100] })
        
        doc.moveDown(8)
        doc.fontSize(8).font('Helvetica').text(`Primary Ticket ID: ${ticket.ticketCode}`, { align: 'center' })
        doc.text(`Note: This ticket is valid for ${quantity} person(s).`, { align: 'center' })

        doc.end()
      } catch (error) {
        reject(error)
      }
    })
  }
}
const { withTransaction } = require('../config/db');
const { generateReferenceNumber } = require('../utils/helpers');
const { sendBookingConfirmation, sendBillingNotification } = require('./emailService');

/**
 * Concurrency-safe amenity reservation service
 */
const createBookingWithValidation = async ({
  userId,
  apartmentId,
  amenityId,
  bookingDate,
  playgroundSlotId,
  purpose,
  userEmail,
  userName,
  apartmentNumber
}) => {
  return await withTransaction(async (conn) => {
    // 1. Fetch Amenity Details with Lock
    const [amenities] = await conn.execute(
      'SELECT * FROM amenities WHERE id = ? AND is_active = 1 FOR SHARE',
      [amenityId]
    );

    if (!amenities || amenities.length === 0) {
      throw new Error('Amenity not found or is currently inactive.');
    }
    const amenity = amenities[0];

    let slotName = null;
    let startTime = null;
    let endTime = null;

    // 2. Specialized Validation for Playground (ID 3 or name 'Playground')
    const isPlayground = amenity.name.toLowerCase().includes('playground') || amenityId === 3;

    if (isPlayground) {
      if (!playgroundSlotId) {
        throw new Error('Please select one of the three playground slots (Morning, Afternoon, Evening).');
      }

      // Check valid slot
      const [slots] = await conn.execute(
        'SELECT * FROM playground_slots WHERE id = ?',
        [playgroundSlotId]
      );
      if (!slots || slots.length === 0) {
        throw new Error('Invalid playground slot selected.');
      }
      slotName = slots[0].slot_name;
      startTime = slots[0].start_time;
      endTime = slots[0].end_time;

      // Lock existing bookings on that date & slot to prevent double-booking race conditions
      const [existing] = await conn.execute(
        `SELECT id, booking_number, status FROM amenity_bookings 
         WHERE amenity_id = ? AND booking_date = ? AND playground_slot_id = ? AND status != 'cancelled'
         FOR UPDATE`,
        [amenityId, bookingDate, playgroundSlotId]
      );

      if (existing.length > 0) {
        throw new Error(`The ${slotName} on ${bookingDate} is already booked. Please choose another slot or date.`);
      }
    } else {
      // For Function Hall, Clubhouse, etc., check single-event exclusivity if required
      if (amenity.name.toLowerCase().includes('hall') || amenity.name.toLowerCase().includes('clubhouse')) {
        const [existing] = await conn.execute(
          `SELECT id FROM amenity_bookings 
           WHERE amenity_id = ? AND booking_date = ? AND status != 'cancelled'
           FOR UPDATE`,
          [amenityId, bookingDate]
        );
        if (existing.length > 0) {
          throw new Error(`${amenity.name} is already reserved on ${bookingDate}. Please pick an alternate date.`);
        }
      }
    }

    // 3. Create Booking Record
    const bookingNumber = generateReferenceNumber('BKG');
    const totalPrice = parseFloat(amenity.booking_price) || 0;

    const [bookingResult] = await conn.execute(
      `INSERT INTO amenity_bookings 
       (booking_number, amenity_id, user_id, apartment_id, booking_date, playground_slot_id, total_price, status, purpose)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)`,
      [bookingNumber, amenityId, userId, apartmentId, bookingDate, playgroundSlotId || null, totalPrice, purpose || '']
    );
    const newBookingId = bookingResult.insertId;

    // 4. Automatically generate a Bill for the booking charge
    let billNumber = null;
    if (totalPrice > 0) {
      billNumber = generateReferenceNumber('INV');
      const dueDate = bookingDate; // due on or before event date
      await conn.execute(
        `INSERT INTO bills 
         (bill_number, user_id, apartment_id, booking_id, bill_type, title, description, amount, billing_date, due_date, status)
         VALUES (?, ?, ?, ?, 'amenity_booking', ?, ?, ?, CURDATE(), ?, 'Pending')`,
        [
          billNumber,
          userId,
          apartmentId,
          newBookingId,
          `${amenity.name} Reservation Fee`,
          `Charge for booking ${amenity.name} on ${bookingDate}${slotName ? ` (${slotName})` : ''}`,
          totalPrice,
          dueDate
        ]
      );
    }

    // 5. Create in-app notification
    await conn.execute(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, ?, ?, 'success', ?)`,
      [
        userId,
        'Amenity Booking Confirmed',
        `Your reservation for ${amenity.name} on ${bookingDate} is confirmed (Ref: ${bookingNumber}).`,
        '/tenant/amenities'
      ]
    );

    // Send async confirmation email outside transaction
    setImmediate(async () => {
      try {
        if (userEmail) {
          await sendBookingConfirmation({
            to: userEmail,
            name: userName,
            bookingNumber,
            amenityName: amenity.name,
            bookingDate,
            slotName,
            totalPrice,
            apartmentNumber
          });

          if (billNumber) {
            await sendBillingNotification({
              to: userEmail,
              name: userName,
              billNumber,
              title: `${amenity.name} Booking`,
              amount: totalPrice,
              dueDate: bookingDate,
              apartmentNumber
            });
          }
        }
      } catch (e) {
        console.warn('[Booking Email Warning]:', e.message);
      }
    });

    return {
      bookingId: newBookingId,
      bookingNumber,
      amenityName: amenity.name,
      bookingDate,
      slotName,
      totalPrice,
      status: 'confirmed'
    };
  });
};

module.exports = {
  createBookingWithValidation
};

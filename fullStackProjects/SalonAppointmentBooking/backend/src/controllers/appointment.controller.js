"use strict";

const appointmentService = require("../services/appointment.service");

const staffAppointmentService = require("../services/staffAppointment.service");

const adminAppointmentService = require("../services/adminAppointment.service");

// Wrap service calls in a standard HTTP response
const handle =
  (action, statusCode = 200) =>
  async (req, res, next) => {
    try {
      const result = await action(req);

      return res.status(statusCode).json({
        success: true,
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  };

// Handle appointment listing requests
const list = (service) =>
  handle((req) => service(req.user.id, req.validatedQuery));

// Handle individual appointment requests
const details = (service) =>
  handle((req) => service(req.user.id, req.validatedParams.id));

// Handle appointment modification requests
const modify = (service) =>
  handle((req) => service(req.user.id, req.validatedParams.id, req.body));

// Create a customer appointment
const createAppointmentController = handle(
  (req) => appointmentService.createAppointment(req.user.id, req.body),
  201,
);

module.exports = {
  createAppointmentController,

  listCustomerAppointmentsController: list(
    appointmentService.listCustomerAppointments,
  ),

  getCustomerAppointmentController: details(
    appointmentService.getCustomerAppointment,
  ),

  cancelAppointmentController: modify(appointmentService.cancelAppointment),

  rescheduleAppointmentController: modify(
    appointmentService.rescheduleAppointment,
  ),

  listStaffAppointmentsController: list(
    staffAppointmentService.listStaffAppointments,
  ),

  getStaffAppointmentController: details(
    staffAppointmentService.getStaffAppointment,
  ),

  updateStaffAppointmentStatusController: modify(
    staffAppointmentService.updateStaffAppointmentStatus,
  ),

  listAdminAppointmentsController: list(
    adminAppointmentService.listAdminAppointments,
  ),

  getAdminAppointmentController: details(
    adminAppointmentService.getAdminAppointment,
  ),

  cancelAdminAppointmentController: modify(
    adminAppointmentService.cancelAdminAppointment,
  ),

  rescheduleAdminAppointmentController: modify(
    adminAppointmentService.rescheduleAdminAppointment,
  ),

  updateAdminAppointmentStatusController: modify(
    adminAppointmentService.updateAdminAppointmentStatus,
  ),
};

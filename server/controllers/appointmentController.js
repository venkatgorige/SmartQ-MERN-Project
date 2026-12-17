import Appointment from '../models/Appointment.js';
import Organization from '../models/Organization.js';
import Branch from '../models/Branch.js';
import Department from '../models/Department.js';
import Service from '../models/Service.js';
import Staff from '../models/Staff.js';
import createNotification from '../utils/createNotification.js';

// Book Appointment
export const bookAppointment = async (req, res, next) => {
    try {
        const {
            organization,
            branch,
            department,
            service,
            appointmentDate,
            timeSlot
        } = req.body;

        if (!organization || !branch || !department || !service || !appointmentDate || !timeSlot) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required appointment details'
            });
        }

        const selectedDate = new Date(appointmentDate);

        if (Number.isNaN(selectedDate.getTime()) || selectedDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Please select a valid future appointment date'
            });
        }

        const organizationData = await Organization.findOne({
            _id: organization,
            status: 'Approved'
        });

        if (!organizationData) {
            return res.status(404).json({
                success: false,
                message: 'Approved organization not found'
            });
        }

        const branchData = await Branch.findOne({ _id: branch, organization });

        if (!branchData) {
            return res.status(400).json({
                success: false,
                message: 'Invalid branch for this organization'
            });
        }

        const departmentData = await Department.findOne({
            _id: department,
            branch,
            organization
        });

        if (!departmentData) {
            return res.status(400).json({
                success: false,
                message: 'Invalid department for this branch'
            });
        }

        const serviceData = await Service.findOne({
            _id: service,
            branch,
            department,
            organization,
            serviceType: 'Appointment'
        });

        if (!serviceData) {
            return res.status(400).json({
                success: false,
                message: 'Invalid appointment service selected'
            });
        }

        const appointment = await Appointment.create({
            organization,
            branch,
            department,
            service,
            customer: req.user._id,
            appointmentDate: selectedDate,
            timeSlot: timeSlot.trim()
        });

        await createNotification(
            req.user._id,
            'Appointment Booked Successfully',
            `Your appointment for ${serviceData.name} has been booked successfully.`,
            'Appointment'
        );

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            data: appointment
        });
    } catch (error) {
        next(error);
    }
};

// Customer: Get My Appointments
export const getMyAppointments = async (req, res, next) => {
    try {
        const appointments = await Appointment.find({
            customer: req.user._id
        })
            .populate('organization', 'name')
            .populate('branch', 'name')
            .populate('department', 'name')
            .populate('service', 'name')
            .populate('customer', 'name email phone')
            .sort({ appointmentDate: 1 });

        res.json({
            success: true,
            count: appointments.length,
            data: appointments
        });
    } catch (error) {
        next(error);
    }
};

// Staff: Get Assigned Appointments
export const getStaffAppointments = async (req, res, next) => {
    try {
        const staff = await Staff.findOne({
            user: req.user._id,
            isActive: true
        });

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: 'Staff profile not found or inactive'
            });
        }

        const appointments = await Appointment.find({
            organization: staff.organization,
            branch: staff.branch,
            department: staff.department,
            service: { $in: staff.assignedServices },
            status: { $nin: ['Cancelled'] }
        })
            .populate('organization', 'name')
            .populate('branch', 'name')
            .populate('department', 'name')
            .populate('service', 'name')
            .populate('customer', 'name email phone')
            .sort({ appointmentDate: 1 });

        res.json({
            success: true,
            count: appointments.length,
            data: appointments
        });
    } catch (error) {
        next(error);
    }
};

// Cancel Appointment
export const cancelAppointment = async (req, res, next) => {
    try {
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            customer: req.user._id
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        if (['Completed', 'Cancelled', 'No-Show'].includes(appointment.status)) {
            return res.status(400).json({
                success: false,
                message: 'This appointment cannot be cancelled'
            });
        }

        appointment.status = 'Cancelled';
        await appointment.save();

        await createNotification(
            req.user._id,
            'Appointment Cancelled',
            'Your appointment has been cancelled successfully.',
            'Appointment'
        );

        res.json({
            success: true,
            message: 'Appointment cancelled successfully',
            data: appointment
        });
    } catch (error) {
        next(error);
    }
};

// Reschedule Appointment
export const rescheduleAppointment = async (req, res, next) => {
    try {
        const { appointmentDate, timeSlot } = req.body;

        if (!appointmentDate || !timeSlot || !timeSlot.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a new date and time slot'
            });
        }

        const selectedDate = new Date(appointmentDate);

        if (
            Number.isNaN(selectedDate.getTime()) ||
            selectedDate <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please select a valid future date'
            });
        }

        const appointment = await Appointment.findOne({
            _id: req.params.id,
            customer: req.user._id
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        if (['Completed', 'Cancelled', 'No-Show'].includes(appointment.status)) {
            return res.status(400).json({
                success: false,
                message: 'This appointment cannot be rescheduled'
            });
        }

        appointment.appointmentDate = selectedDate;
        appointment.timeSlot = timeSlot.trim();

        await appointment.save();

        await createNotification(
            req.user._id,
            'Appointment Rescheduled',
            `Your appointment has been rescheduled to ${selectedDate.toLocaleDateString('en-IN')} at ${timeSlot}.`,
            'Appointment'
        );

        res.json({
            success: true,
            message: 'Appointment rescheduled successfully',
            data: appointment
        });
    } catch (error) {
        next(error);
    }
};
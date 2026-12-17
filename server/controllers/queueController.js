import QueueToken from '../models/QueueToken.js';
import Organization from '../models/Organization.js';
import Branch from '../models/Branch.js';
import Department from '../models/Department.js';
import Service from '../models/Service.js';
import Staff from '../models/Staff.js';
import createNotification from '../utils/createNotification.js';

// Join Queue
export const joinQueue = async (req, res, next) => {
    try {
        const { organization, branch, department, service } = req.body;

        if (req.user.role !== 'Customer') {
            return res.status(403).json({
                success: false,
                message: 'Only customers can join the queue'
            });
        }

        if (!organization || !branch || !department || !service) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required queue details'
            });
        }

        const existingOrganization = await Organization.findOne({
            _id: organization,
            status: 'Approved'
        });

        if (!existingOrganization) {
            return res.status(404).json({
                success: false,
                message: 'Approved organization not found'
            });
        }

        const existingBranch = await Branch.findOne({
            _id: branch,
            organization,
            isActive: true
        });

        if (!existingBranch) {
            return res.status(404).json({
                success: false,
                message: 'Active branch not found'
            });
        }

        const existingDepartment = await Department.findOne({
            _id: department,
            organization,
            branch,
            isActive: true
        });

        if (!existingDepartment) {
            return res.status(404).json({
                success: false,
                message: 'Active department not found'
            });
        }

        const existingService = await Service.findOne({
            _id: service,
            organization,
            branch,
            department,
            serviceType: 'Queue',
            isActive: true
        });

        if (!existingService) {
            return res.status(404).json({
                success: false,
                message: 'Active queue service not found'
            });
        }

        const existingToken = await QueueToken.findOne({
            customer: req.user._id,
            service,
            status: { $in: ['Waiting', 'Called', 'Serving'] }
        });

        if (existingToken) {
            return res.status(409).json({
                success: false,
                message: 'You have already joined this queue'
            });
        }

        const lastToken = await QueueToken.findOne({
            organization,
            branch,
            service
        }).sort({ tokenNumber: -1 });

        const tokenNumber = lastToken
            ? lastToken.tokenNumber + 1
            : 1;

        const token = await QueueToken.create({
            organization,
            branch,
            department,
            service,
            customer: req.user._id,
            tokenNumber
        });

        await createNotification(
            req.user._id,
            'Queue Joined Successfully',
            `Your queue token number is ${tokenNumber}. Please wait for your turn.`,
            'Queue'
        );

        const io = req.app.get('io');

        io.to(`queue_${service}`).emit('queueUpdated', {
            message: 'New customer joined the queue',
            serviceId: service,
            token
        });

        res.status(201).json({
            success: true,
            message: 'Successfully joined the queue',
            data: token
        });

    } catch (error) {
        next(error);
    }
};

// Get Queue
export const getQueue = async (req, res, next) => {
    try {
        const { serviceId } = req.params;

        const existingService = await Service.findById(serviceId);

        if (!existingService) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        let query = { service: serviceId };

        if (req.user.role === 'OrganizationAdmin') {
            if (
                String(req.user.organization) !==
                String(existingService.organization)
            ) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied'
                });
            }

        } else if (req.user.role === 'Staff') {
            const staff = await Staff.findOne({
                user: req.user._id,
                organization: existingService.organization,
                branch: existingService.branch,
                assignedServices: serviceId,
                isActive: true
            });

            if (!staff) {
                return res.status(403).json({
                    success: false,
                    message: 'You are not assigned to this service'
                });
            }

        } else if (req.user.role === 'Customer') {
            query.customer = req.user._id;

        } else {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const queue = await QueueToken.find(query)
            .populate('customer', 'name phone')
            .populate('service', 'name')
            .sort({ createdAt: 1 });

        res.json({
            success: true,
            count: queue.length,
            data: queue
        });

    } catch (error) {
        next(error);
    }
};

// Call Next Token
export const callNextToken = async (req, res, next) => {
    try {
        const { serviceId } = req.params;

        const service = await Service.findById(serviceId);

        if (!service || service.serviceType !== 'Queue') {
            return res.status(404).json({
                success: false,
                message: 'Queue service not found'
            });
        }

        const staff = await Staff.findOne({
            user: req.user._id,
            organization: service.organization,
            branch: service.branch,
            assignedServices: serviceId,
            isActive: true
        });

        if (!staff) {
            return res.status(403).json({
                success: false,
                message: 'You are not assigned to this service'
            });
        }

        const nextToken = await QueueToken.findOne({
            service: serviceId,
            status: 'Waiting'
        }).sort({ tokenNumber: 1 });

        if (!nextToken) {
            return res.status(404).json({
                success: false,
                message: 'No waiting tokens available'
            });
        }

        nextToken.status = 'Called';
        nextToken.calledAt = new Date();

        await nextToken.save();

        await createNotification(
            nextToken.customer,
            'Your Queue Token Is Called',
            `Your token number ${nextToken.tokenNumber} is now being called. Please proceed to the counter.`,
            'Queue'
        );

        const io = req.app.get('io');

        io.to(`queue_${serviceId}`).emit('queueUpdated', {
            message: 'Next token called',
            token: nextToken
        });

        res.json({
            success: true,
            message: 'Next token called successfully',
            data: nextToken
        });

    } catch (error) {
        next(error);
    }
};

// Start Service
export const startService = async (req, res, next) => {
    try {
        const { tokenId } = req.params;

        const token = await QueueToken.findById(tokenId);

        if (!token) {
            return res.status(404).json({
                success: false,
                message: 'Queue token not found'
            });
        }

        const staff = await Staff.findOne({
            user: req.user._id,
            organization: token.organization,
            branch: token.branch,
            assignedServices: token.service,
            isActive: true
        });

        if (!staff) {
            return res.status(403).json({
                success: false,
                message: 'You are not assigned to this service'
            });
        }

        if (token.status !== 'Called') {
            return res.status(400).json({
                success: false,
                message: 'Only called tokens can start service'
            });
        }

        token.status = 'Serving';

        await token.save();

        const io = req.app.get('io');

        io.to(`queue_${token.service}`).emit('queueUpdated', {
            message: 'Service started',
            token
        });

        res.json({
            success: true,
            message: 'Service started successfully',
            data: token
        });

    } catch (error) {
        next(error);
    }
};

// Complete Service
export const completeService = async (req, res, next) => {
    try {
        const { tokenId } = req.params;

        const token = await QueueToken.findById(tokenId);

        if (!token) {
            return res.status(404).json({
                success: false,
                message: 'Queue token not found'
            });
        }

        const staff = await Staff.findOne({
            user: req.user._id,
            organization: token.organization,
            branch: token.branch,
            assignedServices: token.service,
            isActive: true
        });

        if (!staff) {
            return res.status(403).json({
                success: false,
                message: 'You are not assigned to this service'
            });
        }

        if (token.status !== 'Serving') {
            return res.status(400).json({
                success: false,
                message: 'Only serving tokens can be completed'
            });
        }

        token.status = 'Completed';
        token.completedAt = new Date();

        await token.save();

        const io = req.app.get('io');

        io.to(`queue_${token.service}`).emit('queueUpdated', {
            message: 'Service completed',
            token
        });

        res.json({
            success: true,
            message: 'Service completed successfully',
            data: token
        });

    } catch (error) {
        next(error);
    }
};

// Skip Token
export const skipToken = async (req, res, next) => {
    try {
        const { tokenId } = req.params;

        const token = await QueueToken.findById(tokenId);

        if (!token) {
            return res.status(404).json({
                success: false,
                message: 'Queue token not found'
            });
        }

        const staff = await Staff.findOne({
            user: req.user._id,
            organization: token.organization,
            branch: token.branch,
            assignedServices: token.service,
            isActive: true
        });

        if (!staff) {
            return res.status(403).json({
                success: false,
                message: 'You are not assigned to this service'
            });
        }

        if (token.status !== 'Called') {
            return res.status(400).json({
                success: false,
                message: 'Only called tokens can be skipped'
            });
        }

        token.status = 'Skipped';

        await token.save();

        const io = req.app.get('io');

        io.to(`queue_${token.service}`).emit('queueUpdated', {
            message: 'Token skipped',
            token
        });

        res.json({
            success: true,
            message: 'Token skipped successfully',
            data: token
        });

    } catch (error) {
        next(error);
    }
};

// Recall Skipped Token
export const recallSkippedToken = async (req, res, next) => {
    try {
        const { tokenId } = req.params;

        const token = await QueueToken.findById(tokenId);

        if (!token) {
            return res.status(404).json({
                success: false,
                message: 'Queue token not found'
            });
        }

        const staff = await Staff.findOne({
            user: req.user._id,
            organization: token.organization,
            branch: token.branch,
            assignedServices: token.service,
            isActive: true
        });

        if (!staff) {
            return res.status(403).json({
                success: false,
                message: 'You are not assigned to this service'
            });
        }

        if (token.status !== 'Skipped') {
            return res.status(400).json({
                success: false,
                message: 'Only skipped tokens can be recalled'
            });
        }

        token.status = 'Waiting';

        await token.save();

        const io = req.app.get('io');

        io.to(`queue_${token.service}`).emit('queueUpdated', {
            message: 'Skipped token recalled',
            token
        });

        res.json({
            success: true,
            message: 'Skipped token recalled successfully',
            data: token
        });

    } catch (error) {
        next(error);
    }
};

// Mark Token as No-Show
export const markNoShow = async (req, res, next) => {
    try {
        const { tokenId } = req.params;

        const token = await QueueToken.findById(tokenId);

        if (!token) {
            return res.status(404).json({
                success: false,
                message: 'Queue token not found'
            });
        }

        const staff = await Staff.findOne({
            user: req.user._id,
            organization: token.organization,
            branch: token.branch,
            assignedServices: token.service,
            isActive: true
        });

        if (!staff) {
            return res.status(403).json({
                success: false,
                message: 'You are not assigned to this service'
            });
        }

        if (token.status !== 'Called') {
            return res.status(400).json({
                success: false,
                message: 'Only called tokens can be marked as No-Show'
            });
        }

        token.status = 'No-Show';

        await token.save();

        const io = req.app.get('io');

        io.to(`queue_${token.service}`).emit('queueUpdated', {
            message: 'Token marked as No-Show',
            token
        });

        res.json({
            success: true,
            message: 'Token marked as No-Show successfully',
            data: token
        });

    } catch (error) {
        next(error);
    }
};
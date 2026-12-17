import Organization from '../models/Organization.js';
import OrganizationApplication from '../models/OrganizationApplication.js';
import User from '../models/User.js';

// Get Pending Organization Applications
export const getPendingApplications = async (req, res, next) => {
    try {
        const applications = await OrganizationApplication.find({
            status: 'Pending'
        })
            .populate('organization')
            .populate('submittedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: applications.length,
            data: applications
        });
    } catch (error) {
        next(error);
    }
};

// Approve Organization Application
export const approveApplication = async (req, res, next) => {
    try {
        const application = await OrganizationApplication.findById(
            req.params.id
        );

        if (!application) {
            res.status(404);
            throw new Error('Application not found');
        }

        if (application.status !== 'Pending') {
            res.status(400);
            throw new Error('Application has already been reviewed');
        }

        application.status = 'Approved';
        application.reviewedBy = req.user._id;
        application.reviewedAt = new Date();

        await application.save();

        await Organization.findByIdAndUpdate(
            application.organization,
            { status: 'Approved' }
        );

        res.json({
            success: true,
            message: 'Organization approved successfully',
            data: application
        });
    } catch (error) {
        next(error);
    }
};

// Reject Organization Application
export const rejectApplication = async (req, res, next) => {
    try {
        const { reviewRemarks } = req.body;

        const application = await OrganizationApplication.findById(
            req.params.id
        );

        if (!application) {
            res.status(404);
            throw new Error('Application not found');
        }

        if (application.status !== 'Pending') {
            res.status(400);
            throw new Error('Application has already been reviewed');
        }

        application.status = 'Rejected';
        application.reviewedBy = req.user._id;
        application.reviewRemarks = reviewRemarks || '';
        application.reviewedAt = new Date();

        await application.save();

        await Organization.findByIdAndUpdate(
            application.organization,
            { status: 'Rejected' }
        );

        res.json({
            success: true,
            message: 'Organization rejected successfully',
            data: application
        });
    } catch (error) {
        next(error);
    }
};
// Create Organization Admin
export const createOrganizationAdmin = async (req, res, next) => {
    try {
        const { name, email, password, phone, organizationId } = req.body;

        if (!name || !email || !password || !organizationId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email, password and organizationId'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters'
            });
        }

        const organization = await Organization.findById(organizationId);

        if (!organization) {
            return res.status(404).json({
                success: false,
                message: 'Organization not found'
            });
        }

        if (organization.status !== 'Approved') {
            return res.status(400).json({
                success: false,
                message: 'Organization must be approved first'
            });
        }

        const userExists = await User.findOne({
            email: email.toLowerCase()
        });

        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        const admin = await User.create({
            name,
            email,
            password,
            phone,
            organization: organization._id,
            role: 'OrganizationAdmin'
        });

        res.status(201).json({
            success: true,
            message: 'Organization Admin created successfully',
            data: {
                _id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                organization: admin.organization
            }
        });
    } catch (error) {
        next(error);
    }
};
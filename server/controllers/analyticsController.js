import QueueToken from '../models/QueueToken.js';
import Appointment from '../models/Appointment.js';
import Organization from '../models/Organization.js';

// Get Organization Analytics
export const getOrganizationAnalytics = async (req, res, next) => {
    try {
        const { organizationId } = req.params;
        // Check Organization Admin access
        if (
            req.user.role === 'OrganizationAdmin' &&
            req.user.organization?.toString() !== organizationId
        ) {
            return res.status(403).json({
                success: false,
                message: 'You can only access your own organization analytics.'
            });
        }

        const [
            totalTokens,
            waitingTokens,
            completedTokens,
            totalAppointments,
            bookedAppointments,
            completedAppointments
        ] = await Promise.all([
            QueueToken.countDocuments({ organization: organizationId }),
            QueueToken.countDocuments({
                organization: organizationId,
                status: 'Waiting'
            }),
            QueueToken.countDocuments({
                organization: organizationId,
                status: 'Completed'
            }),
            Appointment.countDocuments({ organization: organizationId }),
            Appointment.countDocuments({
                organization: organizationId,
                status: 'Booked'
            }),
            Appointment.countDocuments({
                organization: organizationId,
                status: 'Completed'
            })
        ]);

        const organization = await Organization.findById(organizationId);

        if (!organization) {
            res.status(404);
            throw new Error('Organization not found');
        }

        res.json({
            success: true,
            data: {
                organizationName: organization.name,
                queue: {
                    total: totalTokens,
                    waiting: waitingTokens,
                    completed: completedTokens
                },
                appointments: {
                    total: totalAppointments,
                    booked: bookedAppointments,
                    completed: completedAppointments
                }
            }
        });
    } catch (error) {
        next(error);
    }
};
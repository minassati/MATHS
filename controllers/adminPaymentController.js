const paymentService = require('../services/paymentService');

/**
 * Controller pour la gestion des paiements côté administration
 */
class AdminPaymentController {
    static async getPayments(req, res) {
        try {
            const payments = await paymentService.getAllPayments();
            res.render('admin/payments', { title: 'إثباتات الدفع', payments: payments || [] });
        } catch (err) {
            console.error('AdminPaymentController.getPayments Error:', err);
            res.status(500).send('Erreur interne');
        }
    }

    static async handlePaymentAction(req, res) {
        const { payment_id, action } = req.body;
        try {
            if (action === 'reject') {
                await paymentService.rejectPayment(payment_id);
            } else if (action === 'approve') {
                await paymentService.approvePayment(payment_id);
            }
            res.redirect('/admin/payments');
        } catch (error) {
            if (error.message === 'duplicate_receipt_already_approved') {
                return res.redirect('/admin/payments?error=duplicate_receipt_already_approved');
            }
            console.error('AdminPaymentController.handlePaymentAction Error:', error);
            res.redirect('/admin/payments?error=server_error');
        }
    }
}

module.exports = AdminPaymentController;

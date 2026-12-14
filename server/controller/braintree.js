
var braintree = require("braintree");
require("dotenv").config();

const hasBraintreeCredentials =
  process.env.BRAINTREE_MERCHANT_ID &&
  process.env.BRAINTREE_PUBLIC_KEY &&
  process.env.BRAINTREE_PRIVATE_KEY;

var gateway = hasBraintreeCredentials
  ? new braintree.BraintreeGateway({
      environment: braintree.Environment.Sandbox,
      merchantId: process.env.BRAINTREE_MERCHANT_ID,
      publicKey: process.env.BRAINTREE_PUBLIC_KEY,
      privateKey: process.env.BRAINTREE_PRIVATE_KEY,
    })
  : null;

class brainTree {
  ganerateToken(req, res) {
    if (!gateway) {
      return res.status(503).json({
        message: "Payment service is currently unavailable",
      });
    }

    gateway.clientToken.generate({}, (err, response) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }
      return res.json(response);
    });
  }

  paymentProcess(req, res) {
    if (!gateway) {
      return res.status(503).json({
        message: "Payment service is currently unavailable",
      });
    }

    let { amountTotal, paymentMethod } = req.body;

    gateway.transaction.sale(
      {
        amount: amountTotal,
        paymentMethodNonce: paymentMethod,
        options: {
          submitForSettlement: true,
        },
      },
      (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: err.message });
        }

        if (result.success) {
          console.log("Transaction ID: " + result.transaction.id);
          return res.json(result);
        }

        return res.status(400).json({
          message: result.message,
        });
      }
    );
  }
}

const brainTreeController = new brainTree();
module.exports = brainTreeController;

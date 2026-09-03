import Invoice from "../models/invoice.js";
import Customer from "../models/customer.js";
import Transaction from "../models/transaction.js";

export const createInvoice = async (data) => {
  const { customer, items, dueDate, paidAmount, discount = 0 } = data;
  if (!customer) throw new Error("Customer is required");
  if (!dueDate) throw new Error("Due date is required");

  // Calculate total from items
  const subtotal = (items || []).reduce(
    (sum, item) => {
      const kilo = item.kilo || 0;
      const count = item.count || 0;
      const qty = kilo > 0 ? kilo : (count || 1);
      return sum + qty * (item.unitPrice || 0);
    },
    0,
  );

  const totalAmount = subtotal - discount;

  if (totalAmount <= 0) throw new Error("Invoice total must be greater than 0");

  const invoice = await Invoice.create({
    ...data,
    amount: totalAmount,
  });

  const customerDoc = await Customer.findById(customer);
  if (customerDoc) {
    const transactions = [];

    // Paid amount → credit (رسیدگی) — record only, doesn't change balance
    if (paidAmount && paidAmount > 0) {
      const tx = await Transaction.create({
        customer,
        amount: paidAmount,
        type: "credit",
        description: `پرداخت فاکتور ${invoice.invoiceNumber}`,
        date: new Date(),
      });
      transactions.push(tx._id);
    }

    // Remaining amount → debit (بردگی) — this is what the customer still owes
    const remaining = totalAmount - (paidAmount || 0);
    if (remaining > 0) {
      const tx = await Transaction.create({
        customer,
        amount: remaining,
        type: "debit",
        description: `مانده فاکتور ${invoice.invoiceNumber}`,
        date: new Date(),
      });
      customerDoc.accountBalance += remaining;
      transactions.push(tx._id);
    } else if (remaining < 0) {
      // Overpayment — customer paid more than the factor total
      const overpaid = Math.abs(remaining);
      const tx = await Transaction.create({
        customer,
        amount: overpaid,
        type: "credit",
        description: `پرداخت مازاد فاکتور ${invoice.invoiceNumber}`,
        date: new Date(),
      });
      customerDoc.accountBalance -= overpaid;
      transactions.push(tx._id);
    }

    if (transactions.length > 0) {
      customerDoc.transactionHistory.push(...transactions);
      await customerDoc.save();
    }
  }

  return invoice.populate("customer", "fullName contact accountBalance");
};

export const getAll = async (userId) => {
  // First try scoped query: find invoices for customers created by this user
  const customerIds = await Customer.find({ createdBy: userId }).distinct("_id");
  let invoices = await Invoice.find({ customer: { $in: customerIds } })
    .sort({ createdAt: -1 })
    .populate("customer", "fullName contact accountBalance");

  // If no scoped results, fall back to returning all invoices
  // (handles customers created before createdBy field existed)
  if (invoices.length === 0) {
    invoices = await Invoice.find()
      .sort({ createdAt: -1 })
      .populate("customer", "fullName contact accountBalance");
  }

  return invoices;
};

export const getById = async (id) => {
  const invoice = await Invoice.findById(id).populate("customer", "fullName contact accountBalance");
  if (!invoice) {
    const error = new Error("Invoice not found");
    error.status = 404;
    throw error;
  }
  return invoice;
};

export const updateInvoice = async (id, data) => {
  const invoice = await Invoice.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate("customer", "fullName contact accountBalance");
  if (!invoice) {
    const error = new Error("Invoice not found");
    error.status = 404;
    throw error;
  }
  return invoice;
};

export const deleteInvoice = async (id) => {
  const invoice = await Invoice.findByIdAndDelete(id);
  if (!invoice) {
    const error = new Error("Invoice not found");
    error.status = 404;
    throw error;
  }
  return invoice;
};

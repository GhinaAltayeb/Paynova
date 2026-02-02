// functionProvider.js

import { freezeAccount, getAccount } from "@/lib/Accounts";
import { editAccount } from "@/lib/AccountsManagement";
import { exchange, getRate, getRates } from "@/lib/Exchange";
import { addJar, deleteJar, depositToJar, editJar, emptyJar, getJars } from "@/lib/Jars";
import { applyLoan, getLoans, repayForLoan } from "@/lib/Loans";
import { getRepaymentsLoan } from "@/lib/LoansManagement";
import { addPayment, deletePayment, getPayments, updatePayment } from "@/lib/Payments";
import { externalTransaction, getTransactions } from "@/lib/Transactions";
import { getUserAccounts } from "@/lib/UsersManagement";

const FUNCTION_MAP = {
    show_account: {
        api: getAccount,
        needed_args: ["account_id"],
        url:"/account-details"
    },

    list_accounts: {
        api: getUserAccounts,
        needed_args: ["user_id"],
        url:""
    },

    update_account_name: {
        api: editAccount,
        needed_args: ["account_id", "name"],
    },

    freeze_account: {
        api: freezeAccount,
        needed_args: ["account_id"],
    },

    Apply_loan: {
        api: applyLoan,
        needed_args: [
            "account_id",
            "amount",
            "term_months",
            "purpose",
            "loan_type",
        ],
    },

    Get_all_loans_user: {
        api: getLoans,
        needed_args: [
            "account_id",
        ],
        url:"/loans"
    },

    getPayments: {
        api: getRepaymentsLoan,
        needed_args: ["loan_id"],
        url:"/loan-details"

    },

    repay: {
        api: repayForLoan,
        needed_args: [
            "loan_id",
        ],
    },

    
    get_calendar_payments: {
        api: getPayments,
        needed_args: ["account_id"],
        url:"/payments"
    },

    create_calendar_payment: {
        api: addPayment,
        needed_args: [
            "account_id",
            // "title",
            // "amount",
            // "start",
        ],
    },

    update_calendar_payment: {
        api: updatePayment,
        needed_args: [
            "account_id",
            "calendar_id",
            // "title",
            // "amount",
            // "start",
        ],
    },

    delete_calendar_payment: {
        api: deletePayment,
        needed_args: ["account_id", "payment_id"],
    },

    exchange_currency: {
        api: exchange,
        needed_args: ["account_id"],
    },

    get_rate: {
        api: getRate,
        needed_args: [],
    },

    get_syp_exchange_rates: {
        api: getRates,
        needed_args: [],
        url:"/exchange-rate"
    },

    get_jars: {
        api: getJars,
        needed_args: ["account_id"],
        url:"/pocket"
    },

    create_jar: {
        api: addJar,
        needed_args: ["account_id"],
    },

    update_jar: {
        api: editJar,
        needed_args: ["account_id" , "jar_id"],
    },

    delete_jar: {
        api: deleteJar,
        needed_args: ["account_id" , "jar_id"],
    },

    transfer_to_jar: {
        api: depositToJar,
        needed_args: ["account_id" , "jar_id"],
    },

    empty_jar: {
        api: emptyJar,
        needed_args: ["account_id" , "jar_id"],
    },

    external_transaction: {
        api: externalTransaction,
        needed_args: ["frome_account_number"],
    },

    get_transactions: {
        api: getTransactions,
        needed_args: ["account_id"],
        url:"/transactions"
    },    
};

export function provider(functionName) {
    return FUNCTION_MAP[functionName] || null;
}

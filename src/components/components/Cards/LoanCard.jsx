import React from "react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MainBtn } from "@/components/components/Buttons/ButtonComp";
import { LampIcon } from "lucide-react";

function LoanCard({ loan, onRepay, onViewDetails }) {
    const totalPayable = Number(loan.total_payable) || 0;
    const totalPaid = Number(loan.total_paid) || 0;

    const progress =
        totalPayable > 0
            ? Math.min((totalPaid / totalPayable) * 100, 100)
            : 0;


    // Format currency
    const formatCurrency = (amount) => {
        if (!amount) return "0.00 SYP";
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(parseFloat(amount));
    };


    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return "Not set";
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <div className="main-card flex flex-col gap-3">
            <div className="flex justify-between items-center">
                <h3 className="mb-0! text-text-primary!">
                    {loan.amount > 100000 ? "Large" : "Personal"} Loan
                </h3>
                <Badge
                    className={`rounded-custom! text-[12px]! px-2.5 py-1.5 ${loan.status === 'active' ? 'bg-[#B5F3C0] text-green!' :
                        loan.status === 'approved' ? 'bg-yellow-100 text-yellow-600!' :
                            loan.status === 'completed' ? 'bg-[#B5F3C0] text-green!' :
                                'bg-[#eebab3] text-danger!'
                        }`}
                >
                    {loan.status}
                </Badge>
            </div>

            <p className="text-medium mb-0 text-text-dark">{loan.purpose}</p>

            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <span className='text-grey text-[14px]'>Loan Amount:
                        <span className='text-text-dark ml-3!'>{formatCurrency(loan.amount)} SYP</span>
                    </span>
                </div>

                <div className="flex justify-between items-center">
                    <span className='text-grey text-[14px]'>Interest Rate:
                        <span className='text-text-dark ml-3!'>{loan.interest_rate}%</span>
                    </span>
                </div>

                <div className="flex justify-between items-center">
                    <span className='text-grey text-[14px]'>Term:
                        <span className='text-text-dark ml-3!'>{loan.term_months} months</span>
                    </span>
                </div>

                <div className="flex justify-between items-center">
                    <span className='text-grey text-[14px]'>Monthly Payment:
                        <span className='text-text-dark ml-3!'>{formatCurrency(LampIcon.monthly_payment)} SYP</span>
                    </span>
                </div>

                <div className="flex justify-between items-center">
                    <span className='text-grey text-[14px]'>Total Payable:
                        <span className='text-text-dark ml-3!'>{formatCurrency(loan.total_payable)} SYP</span>
                    </span>
                </div>

                <div className="flex justify-between items-center">
                    <span className='text-grey text-[14px]'>Remaining Amount:
                        <span className='text-text-dark font-bold ml-3!'>{formatCurrency(loan.remaining_amount)} SYP</span>
                    </span>
                </div>

                {loan.completed_at && (
                    <div className="flex justify-between items-center ">
                        <span className='text-grey'>Completed:
                            <span className='text-text-dark ml-3!'>{formatDate(loan.completed_at)}</span>
                        </span>
                    </div>
                )}
            </div>

            {/* Progress Bar - Shows how much has been paid vs total */}
            <div className="mt-2">
                <div className="flex justify-between mb-1 text-small">
                    <span className="text-grey">Repayment Progress</span>
                    <span className="text-text-dark">{progress.toFixed(1)}%</span>
                </div>

                <Progress className="bg-bg-grey h-2" value={progress} />

                <div className="flex justify-between items-center mt-1">
                    <span className='flex justify-between text-small text-grey'>Paid:
                        <span className='text-text-dark ml-2'> {formatCurrency(loan.total_paid)} SYP</span>
                    </span>
                    <span className='text-grey flex justify-between text-small text-grey'>Paid:
                        <span className='text-text-dark ml-2'> {formatCurrency(loan.total_payable)} SYP</span>
                    </span>
                </div>
            </div>

            {loan.status === "active" && (
                <div className="flex mt-1">
                    <MainBtn
                        details={{
                            title: "View Details",
                            classes: "main-btn text-medium! grow-1",
                            onclick: onViewDetails,
                        }}
                    />
                </div>
            )}

            {loan.status === "completed" && (
                <div className="mt-4 p-3 bg-green-50 rounded-md">
                    <p className="text-green-700 text-medium text-center">
                        ✓ Loan completed on {formatDate(loan.completed_at)}
                    </p>
                </div>
            )}
        </div>
    );
}

export default LoanCard;

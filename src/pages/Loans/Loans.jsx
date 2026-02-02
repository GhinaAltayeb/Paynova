import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router';
import { useNavigate } from 'react-router';

import { Toaster } from 'sonner';

import { useUser } from '@/UseContext/User';
import { useLoanTypes } from '@/UseContext/LoanTypesContext';
import { MainBtn } from '@/components/components/Buttons/ButtonComp';
import LoanCard from '@/components/components/Cards/LoanCard';
import ReportsCard from '@/components/components/Cards/ReportsCard'
import LoanRequestModal from './LoanRequestModal';
import LoanRepayModal from './LoanRepayModal';
import { getLoans } from '@/lib/Loans';
import { handleAxiosError } from '@/util/handleAxiosError';
import { formatSalary } from '@/util/format';
import { finishActionSuccess, setActionLoading } from '@/util/actionLoading';

import { FaPlus } from "react-icons/fa6";

function Loans() {
  const navigate = useNavigate()
  const location = useLocation();

  const { loanTypes, fetchTypesError, fetchTypesLoading } = useLoanTypes();

  const { accountID: accountid } = useUser()
  const accountID =
    location.state?.accountID ||
    accountid ||
    null;
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showRepayModal, setShowRepayModal] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [loans, setLoans] = useState([])

  const [actionStatus, setActionStatus] = useState({
    "fetch": { loading: false, error: "" },
    "fetchType": { loading: false, error: "" },
    "apply": { loading: false, error: "" },
  });

  useEffect(() => {
    if (accountID) {
      getLoansFun()
    }
  }, [accountID])


  const getLoansFun = async () => {
    setActionLoading(setActionStatus, "fetch", true)
    try {
      const response = await getLoans(accountID)
      if (response.data.success) {
        console.log(response.data)
        setLoans(response.data.data)
      }
    }
    catch (err) {
      setActionLoading(setActionStatus, 'fetch', false, handleAxiosError(err))
    }
    finally {
      finishActionSuccess(setActionStatus, "fetch")
    }
  }

  const activeLoans = loans.filter(loan => loan.status === 'active');
  const nonActiveLoans = loans.filter(loan => loan.status !== 'active');

  return (
    < >
      <Toaster richColors position="top-right" />
      <div className='content flex flex-col gap-5'>
        {(actionStatus.fetch.loading || fetchTypesLoading) && (
          <div className='flex justify-center size-full'><span className="loader">Load&nbsp;ng</span></div>
        )}

        {(actionStatus.fetch.error && !actionStatus.fetch.loading) && (
          <div className="text-red-500 text-large text-center py-4">{actionStatus.fetch.error}</div>
        )}

        {(fetchTypesError && !fetchTypesLoading) && (
          <div className="text-red-500 text-large text-center py-4">{fetchTypesError
          }</div>
        )}

        {!actionStatus.fetch.loading && !fetchTypesLoading && !actionStatus.fetch.error && !fetchTypesError && (
          <>
            {/* Loans report */}
            <div className='grid md:grid-cols-[1fr_1fr] lg:grid-cols-[1fr_1fr_1fr_40px] items-start gap-3 lg:gap-5!'>
              <ReportsCard
                title="Total Payable:"
                amount={formatSalary(
                  loans
                    ?.filter(l => l.status === 'active')
                    .reduce((sum, l) => sum + (l.remaining_amount || 0), 0)
                )}
                image="/images/jar.png"
                className="flex-row items-center! gap-3" className2="flex-row items-center!"
              />

              <ReportsCard
                title="Active Loans :"
                amount={activeLoans.length}
                image="images/active.png"
                className="flex-row items-center! gap-3" className2="flex-row items-center!"
              />

              <ReportsCard
                title="Completed Loans :"
                amount={loans?.filter(l => l.status === "completed").length}
                image="images/completed.png"
                className="flex-row items-center! gap-3" className2="flex-row items-center!"
              />
              <div className='flex items-center p-4 gap-4 lg:hidden'>
                <MainBtn details={{ icon: <FaPlus />, classes: "main-btn self-center justify-self-center rounded-[50%]! py-6!", onclick: () => setShowRequestModal(true), }} />
                <h4 className='text-text-primary! text-normal! mb-0'>Request New Loan</h4>
              </div>
              <MainBtn details={{ icon: <FaPlus />, classes: "hidden! lg:block! main-btn self-center justify-self-center rounded-[50%]! py-6!", onclick: () => setShowRequestModal(true), }} />
            </div>

            {/* active loans */}
            <div>
              <h3 className='text-text-primary! mb-5!'>Acitve Loans</h3>
              {activeLoans.length === 0 ? (
                <p className="text-grey text-center text-3xl">No active loans</p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeLoans.map(loan => (
                    <LoanCard
                      key={loan.id}
                      loan={loan}
                      onViewDetails={() =>
                        navigate('/loan-details', { state: { loanID: loan.id } })
                      }
                    />
                  ))}
                </div>
              )}
            </div>

            {/* non active loans */}
            <div>
              <h3 className='text-text-primary! mb-5!'>Rejected / Approved Loans</h3>
              {nonActiveLoans.length === 0 ? (
                <p className="text-grey text-center text-3xl">No loans</p>
              ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {nonActiveLoans.map(loan => (
                    <LoanCard
                      key={loan.id}
                      loan={loan}
                      onViewDetails={() =>
                        navigate('/loan-details', { state: { loanID: loan.id } })
                      }
                    />
                  ))}
                </div>
              )}
            </div>


            {/* Modals */}
            {showRequestModal && (
              <LoanRequestModal
                open={showRequestModal}
                onClose={() => setShowRequestModal(false)}
                loanTypes={loanTypes}
                setLoans={setLoans}
              />
            )}
          </>
        )}
      </div>
    </ >
  )
}

export default Loans
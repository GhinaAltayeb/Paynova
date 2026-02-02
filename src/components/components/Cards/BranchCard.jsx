import React from 'react'
import { MapPin, Phone, Clock } from "lucide-react";
import { Separator } from '@/components/ui/separator';

function BranchCard({ branch }) {
    return (
        <div className='branch-card pb-7 '>
                <div className='flex justify-between'>
                    <h4 className="text-lg font-semibold text-text-primary! mb-0">{branch.name}</h4>
                    <p className="text-small text-muted-foreground mb-0">{branch.city}</p>
                </div>
                <div className="mt-3 flex flex-col row-gap-2 text-sm">
                    <p><img src="/public/images/bank-location.png" alt="" /> {branch.address}</p>
                    <p className="text-small flex items-center gap-2 mb-0"><img src="/public/images/phone.png" alt="" /> {branch.phone}</p>
                    <p className="text-small flex items-center gap-2 mb-0"><img src="/public/images/clock.png" alt="" /> {branch.opening_hours}</p>
                </div>
            {/* <Separator className={"mt-5 separator"} /> */}
        </div>
    )
}

export default BranchCard

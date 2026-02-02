import * as React from 'react';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { MainBtn, MainLink } from '@/components/components/Buttons/ButtonComp';

export default function CalendarComp() {
    return (
        <div className='main-card flex flex-col row-gap-3 h-full justify-between '>
            <h3 className='main-title'>Upcoming Payment</h3>
            <div className='grid grid-cols-9 md:grid-cols-7 gap-x-6 gap-y-4'>
                {Array.from({ length: 31 }).map((_, i) => (
                    <div key={i} className='bg-grey/20 dark:bg-bg-grey size-7 relative'>
                        {i === 30 && (
                            <div className="rounded-full bg-accent-light -top-0.5 absolute size-8"></div>
                        )}
                    </div>
                ))}
            </div>
            <p className='text-grey text-small'>Jan 31, Rent Payment : $1250</p>
            <MainLink details={{ title: "View Full Calendar", classes: "main-btn" , path: "/payments" }} />
        </div>
    );
}
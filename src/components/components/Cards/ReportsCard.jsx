import React from 'react'

function ReportsCard({ title, title2, title3, icon, image, amount, amount2, amount3, className, className2 }) {
    return (
        <div className={`main-card reports-card flex flex-col min-sm:flex-row min-lg:flex-col items-center md:items-start gap-4 ${className || ""}`}>
            <div className='rounded-full size-18 flex justify-center items-center bg-linear-to-b from-[#f58c80] to-[#8786c0]'>
                {icon && (icon)}
                {image && (

                    <img className='size-12' src={image} alt="" />
                )}
            </div>
            <div className='flex items-center flex-wrap gap-x-3'>
                <div className={`flex flex-col items-center min-sm:items-start md:items-start gap-2 ${className2 || ""}`}>
                    <h4 className='text-text-primary! text-normal! text-center sm:text-start! mb-0'>{title}</h4>
                    <span className='text-text-secondary text-normal font-semibold'>{amount}{title2 ? ',' : ''}</span>
                </div>
                {title2 && title3 && (
                    <>
                        <div className={`flex items-start min-[400px]:items-center md:items-start gap-2 ${className2 || ""}`}>
                            <h4 className='text-text-primary! text-normal! text-center sm:text-start! mb-0'>{title2}</h4>
                            <span className='text-text-secondary text-normal font-semibold'>{amount2},</span>
                        </div>
                        <div className={`flex items-start min-[400px]:items-center md:items-start gap-2 ${className2 || ""}`}>
                            <h4 className='text-text-primary! text-normal! text-center sm:text-start! mb-0'>{title3}</h4>
                            <span className='text-text-secondary text-normal font-semibold'>{amount3}</span>
                        </div>
                    </>
                )}
            </div>
            
        </div>
    )
}

export default ReportsCard

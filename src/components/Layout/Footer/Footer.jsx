import React from 'react'
import { IoIosArrowRoundForward } from "react-icons/io";
import { GoArrowRight } from "react-icons/go";
import { Link } from 'react-router';

import "./Footer.css"
function Footer() {
    return (
        <footer className='bg-bg-primary border-t-grey/50 border-t text-normal px-6 py-3 items-center justify-center flex flex-wrap shrink-0  gap-y-3 gap-x-6'>
            <p className='text-[color:#848383] mb-0' >© 2025 MyBank — All rights reserved.</p>
            <div className="flex gap-3">
                <Link to="/privacy" >Privacy <GoArrowRight className='' /></Link>
                <Link to="/terms">Terms <GoArrowRight className='' /></Link>
            </div>
        </footer>
    )
}

export default Footer

import React, { useState } from 'react'

import { toast, Toaster } from 'sonner'

import { MainBtn } from '@/components/components/Buttons/ButtonComp'
import BranchCard from '@/components/components/Cards/BranchCard'
import MainCard from '@/components/components/Cards/MainCard'
import Map from '@/components/Features/Map/Map'

import './Branches.css'
function Branches() {
    const branchesss = [
        {
            "id": 1,
            "name": "Syria National Bank – Damascus Main",
            "city": "Damascus",
            "address": "123 Al-Abbassiyyin St",
            "phone": "+963112223344",
            "opening_hours": "08:00-16:00",
            "latitude": 33.510414,
            "longitude": 36.278336
        },
        {
            "id": 2,
            "name": "Syria National Bank – Aleppo Central",
            "city": "Aleppo",
            "address": "45 Al-Hamidiya Souq, Old City",
            "phone": "+963213334455",
            "opening_hours": "08:30-17:00",
            "latitude": 36.216667,
            "longitude": 37.166668
        },
        {
            "id": 3,
            "name": "Syria National Bank – Homs Branch",
            "city": "Homs",
            "address": "88 Hafez Al-Assad Blvd",
            "phone": "+963314445566",
            "opening_hours": "09:00-17:30",
            "latitude": 34.7304,
            "longitude": 36.7092
        },
        {
            "id": 4,
            "name": "Syria National Bank – Latakia Office",
            "city": "Latakia",
            "address": "17 Al-Quds Street",
            "phone": "+963415556677",
            "opening_hours": "08:00-16:00",
            "latitude": 35.5185,
            "longitude": 35.7904
        },
        {
            "id": 5,
            "name": "Syria National Bank – Tartus Branch",
            "city": "Tartus",
            "address": "210 Corniche Road",
            "phone": "+963436667788",
            "opening_hours": "08:00-15:30",
            "latitude": 34.8970,
            "longitude": 35.8865
        }
    ]
    const [branches, setBranches] = useState(branchesss)
    const [filteredBranches, setFilteredBranches] = useState(branchesss)

    const [cityFilter, setCityFilter] = useState("");
    const [userLocation, setUserLocation] = useState(null)


    // handle city search
    const handleSearch = (e) => {
        const value = e.target.value.toLowerCase();
        setCityFilter(value);
        setFilteredBranches(
            branches.filter((b) => b.city.toLowerCase().includes(value))
        );
    };

    // get user location on button click
    const handleFindNearest = () => {
        if (!navigator.geolocation) {
            toast.error("Geolocation not supported by your browser");
            return;
        }

        navigator.geolocation.getCurrentPosition(pos => {
            const userLoc = {
                lat: pos.coords.latitude,
                lng: pos.coords.longitude
            }
            setUserLocation(userLoc)
            findNearestBranch(userLoc)
        }, () => toast.error("Unable to get your location")
        )
    }

    // Find nearest branch to user
    const findNearestBranch = (userLoc) => {
        let nearest = null;
        let minDistance = Infinity;
        branches.forEach(branch => {
            const d = getDistance(
                userLoc.lat,
                userLoc.lng,
                branch.latitude,
                branch.longitude
            )
            if (d < minDistance) {
                minDistance = d
                nearest = branch
            }
        })
        setNearestBranch(nearest)
        if (nearest) setFilteredBranches([nearest]);
    }

    const getDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // km
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLon = ((lon2 - lon1) * Math.PI) / 180;
        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    return (
        <>
            <Toaster richColors position="top-right" />
            <div className='content flex'>
                <div className='w-full grid grid-cols-1 lg:grid-cols-[1fr_300px] xl:grid-cols-[1fr_400px] gap-16 '>
                    {/* left col */}
                    <div className='flex flex-col gap-16'>

                        {/*Map with find nearby locations */}
                        <MainCard title="Find Nearby Locations"  >
                            <Map filteredBranches={filteredBranches} userLocation={userLocation} />
                            <div className="flex flex-col items-stretch! sm:flex-row gap-3 justify-between sm:items-center">
                                <input
                                    type="text"
                                    placeholder="Search by city..."
                                    value={cityFilter}
                                    onChange={handleSearch}
                                    className=" text-text-primary/100! text-small! border border-grey cus-box-shadow focus-visible:shadow-none! rounded-xl px-3 py-2 w-full sm:w-2/4 "
                                />
                                <MainBtn details={{ title: "Find Nearest Branch", classes: "secondary-btn text-small!", onclick: handleFindNearest }} />
                            </div>
                        </MainCard>

                        {/* branches list */}
                        <MainCard title="Location List">
                            <div className='grid md:grid-cols-2 gap-8 xl:gap-x-12 gap-y-7'>
                                {branches.length === 0 ? (
                                    <p>no Branch to show</p>
                                ) : (
                                    <>
                                        {branches.map((branch, index) => (
                                            <BranchCard key={branch.id} branch={branch} />
                                        ))}
                                    </>
                                )}
                            </div>
                        </MainCard>
                    </div>

                    {/* right col */}
                    <div className='flex flex-col sm:flex-row lg:flex-col gap-5 gap-y-16'>
                        {/* announcement */}
                        <MainCard
                            title="Important Announcements"
                            cardClass="sm:flex-1 lg:flex-initial items-center bg-linear-to-b! from-yellow-100 to-white border-t-0! dark:from-[#5f3b36] "
                            textClass="text-[#562828] text-center dark:text-white!"
                        >
                            <img className='size-36' src="/images/marketing.png" alt="" />
                            <p className='text-normal text-center  text-[#562828] px-10 sm:px-3 md:px-10'>Abu-rummaneh branch will have reduced hours(9 AM- 1 PM) on Sunday,Nov 15  due maintenance.</p>
                        </MainCard>

                        {/* contact support */}
                        <MainCard
                            title="Contact & Support"
                            cardClass='sm:flex-1 lg:flex-initial text-center items-center bg-linear-to-t! from-bg-dark-blue/80! to-white border-0'
                            textClass="dark:text-bg-primary!"
                        >
                            <p className='text-normal'>
                                Customer Service Line :
                                +963 11 3324589
                            </p>
                            <p className='text-normal'>
                                Stolen Card Hotline :
                                +963 11 5696
                            </p>
                            <p className='text-normal'>
                                Online Banking Support :
                                +963 11 444587
                            </p>
                        </MainCard>
                    </div>
                </div>
            </div>
        </ >
    )
}

export default Branches

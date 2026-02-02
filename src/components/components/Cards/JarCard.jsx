import React from 'react'
import { Badge } from "@/components/ui/badge"
import { Progress } from '@/components/ui/progress'
import { MainBtn } from '../Buttons/ButtonComp'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { HiOutlineDotsVertical } from "react-icons/hi";
import { AiOutlineEdit } from "react-icons/ai";
import { MdDeleteOutline } from "react-icons/md";

function JarCard({ jar, onEdit, onDelete, onEmpty, onDeposit }) {
    const { goal_name: title, status, description: desc, target_amount: target, currency, currencySymbol, current_amount: current, completed_at: date } = jar
    return (
        <div className='main-card flex flex-col gap-3'>
            <div className='flex justify-between items-center'>
                <h3 className='mb-0! text-text-primary!'>{title}</h3>
                <div className='flex items-center gap-2'>
                    <Badge variant="default" className="rounded-custom! text-[10px]! px-2.5 py-1.5">{status}</Badge>
                    <DropdownMenu>
                        <DropdownMenuTrigger className='focus-visible:border-none! menu flex items-center gap-3' >
                            <HiOutlineDotsVertical size={20} className='text-grey' />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="drop-down-content" side="top" align="center" sideOffset={8}>
                            {status !== 'completed' && (<DropdownMenuItem className="navbr-manu-li">
                                <button
                                    className='flex gap-2.5 items-center '
                                    onClick={() => onEdit(jar)}
                                >
                                    <AiOutlineEdit className='text-accent-secondary size-8 text-medium' />
                                    Edit Jar
                                </button>
                            </DropdownMenuItem>
                            )}
                            <DropdownMenuItem className="navbr-manu-li">
                                <button
                                    className='flex gap-2.5 items-center'
                                    onClick={() => onDelete(jar.jar_id, 'delete')}
                                >
                                    <MdDeleteOutline className='text-accent-secondary size-8 text-medium' />
                                    Delete Jar
                                </button>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
            <p className='text-medium mb-0 text-text-dark min-h-8'>{desc}</p>
            <span className='text-grey text-[14px]'>Target: <span className='text-text-dark'>{current} {currencySymbol} / {target} {currencySymbol}</span></span>
            <Progress color="" value={(current * 100) / target} className="bg-bg-grey" />
            <span className={`text-grey text-[14px] ${date ?? "invisible"}`}>Completed at:<span className='text-text-dark'> {date}</span></span>
            <div className='flex gap-3'>
                {(status !== 'completed' || (status !== 'completed' && parseFloat(current) !== parseFloat(target))) && (
                    <MainBtn details={{
                        title: "Deposit",
                        classes: "main-btn text-medium! grow-1",
                        onclick: () => onDeposit(jar.jar_id, jar.currency)
                    }} />
                )}

                {status !== 'completed' && parseFloat(current) > 0 && (
                    <MainBtn details={{
                        title: "Empty",
                        classes: "outline-btn text-medium! grow-1",
                        onclick: () => onEmpty(jar.jar_id, 'empty')
                    }} />
                )}
            </div>
        </div>
    )
}

export default JarCard

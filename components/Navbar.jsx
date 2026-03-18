'use client'
import {useState} from 'react'
import { Menu, X } from 'lucide-react'
import Link from 'next/link'
const navlinks = [
    {href: '#features', label: 'Features'},
    {href: '#pricing', label: 'Pricing'},
    {href: '#help', label: 'Help'}
]
const Navbar = () => {
    const[isNavOpen, setIsNavOpen] = useState(false)
  return (
    <header>
    <nav className='container mx-auto p-3 flex items-center w-full'>
        <div className=' w-full flex items-center justify-between'>
            {/* Logo */}
            <a href='/' className='text-3xl font-bold glow-text text-[#133d04] cursor-pointer'>
            WaitlistForm
            </a>

            {/* Desktop Nav */}
            <div className='hidden md:flex items-center'>
                {navlinks.map((link, index) => 
                
                <a
                    href={link.href}
                    key={index}
                    className='text-gray-500 px-10 hover:text-gray-800 cursor-pointer'
                >
                    {link.label}
                </a>
                )}
            </div>

                
            <div className='flex px-1 gap-3'>
                {/* Form button */}
                <Link href={"/login"}>
                    <button className='btn btn-ghost rounded-2xl'>Log In</button>
                </Link>

                <Link href={"/signup"}>
                    <button className="btn hover:bg-primary bg-primary border-none rounded-2xl text-white ">Create Form</button>
                </Link>

                {/* Menu Icon */}
                <button className='md:hidden px-3 cursor-pointer' onClick={() => setIsNavOpen((prev) => (!prev))}>
                {isNavOpen ? <X size={25}/> : <Menu size={25}/>}
                </button>
            </div>           
        </div>
    </nav>
            {/* Mobile Nav */}
            {isNavOpen && (
                <div className='md:hidden animate-fade-in'>
                    <div className='container mx-auto px-6 py-6 flex flex-col gap-4 text-center'>
                        {navlinks.map((link, index) => 
                
                        <a
                            href={link.href}
                            key={index}
                            onClick={() => setIsNavOpen(false)}
                            className='text-gray-500 px-10 text-lg hover:text-gray-800 cursor-pointer'
                        >
                            {link.label}
                        </a>
                )}
            </div>

                </div>
                

            )}

            
            <hr></hr>
    </header>


  )
}

export default Navbar
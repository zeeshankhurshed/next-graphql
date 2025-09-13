'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import React, { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LogOut, Menu, X } from 'lucide-react';

export default function Navbar() {
  const { data: session, status } = useSession();
  const user = session?.user;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo - left */}
        <Link href="/">
          <h2 className="text-xl font-semibold">
            <span>Next.js</span> + <span className="text-primary">GraphQL</span>
          </h2>
        </Link>

        {/* Hamburger - mobile only */}
        <button
          className="lg:hidden p-2 rounded-md focus:outline-none focus:ring"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Desktop nav + user - hidden on mobile */}
        <div className="hidden lg:flex items-center gap-6">
          <nav className="flex items-center gap-6 relative">
            <Link href="/">Home</Link>

            {session?.user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="px-2 cursor-pointer">
                    Notes
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/createNote" className='cursor-pointer'>Create Note</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/viewNote" className='cursor-pointer'>View Notes</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </nav>

          {/* User Section */}
          {status === 'loading' ? (
            <span className="text-sm text-gray-500">Loading...</span>
          ) : status === 'authenticated' && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8 border-slate-300">
                    {user.image ? (
                      <AvatarImage src={user.image} alt={user.name ?? ''} />
                    ) : (
                      <AvatarFallback className="cursor-pointer bg-teal-500 text-white">
                        {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                      </AvatarFallback>
                    )}
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="font-medium">{user.name}</p>
                    <span className="text-sm text-gray-500">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    signOut({ callbackUrl: '/' });
                  }}
                  className="p-1 cursor-pointer flex gap-1"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button className="bg-teal-500 hover:bg-teal-600 text-white cursor-pointer">
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white shadow-md">
          <nav className="flex flex-col p-4 gap-4">
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>
              Home
            </Link>

            {session?.user && (
              <>
                <Link href="/createNote" className='cursor-pointer' onClick={() => setIsMobileMenuOpen(false)}>
                  Create Note
                </Link>
                <Link href="/viewNote" className='cursor-pointer' onClick={() => setIsMobileMenuOpen(false)}>
                  View Notes
                </Link>
              </>
            )}

            {status === 'authenticated' && user ? (
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="text-left text-red-600"
              >
                Sign Out
              </button>
            ) : (
              <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
                Login
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

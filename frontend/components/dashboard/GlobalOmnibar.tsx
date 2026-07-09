"use client"

import * as React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { 
  SearchIcon, 
  UserIcon, 
  BookOpenIcon, 
  LayersIcon, 
  ArrowRightIcon,
  Loader2Icon
} from "lucide-react"

import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command"
import { searchService } from "@/services/search"
import { SearchResults } from "@/types/search"

export function GlobalOmnibar() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResults>({ users: [], exams: [], departments: [] })
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults({ users: [], exams: [], departments: [] })
      return
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true)
      try {
        const data = await searchService.globalSearch(query)
        setResults(data)
      } catch (err) {
        console.error("Omnibar search failed:", err)
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => clearTimeout(delayDebounce)
  }, [query])

  const handleSelect = (url: string) => {
    setOpen(false)
    router.push(url)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center gap-2 px-3 py-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 rounded-lg border border-slate-200 dark:border-zinc-700 transition-colors"
      >
        <SearchIcon className="h-3.5 w-3.5" />
        <span>Global search...</span>
        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen} title="Global Search" description="Search for users, exams, and departments...">
        <div className="relative">
          <CommandInput
            placeholder="Type at least 2 characters to search..."
            value={query}
            onValueChange={setQuery}
          />
          {loading && (
            <div className="absolute right-3 top-3.5 flex items-center">
              <Loader2Icon className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          )}
        </div>
        <CommandList>
          <CommandEmpty>No results found for "{query}".</CommandEmpty>

          {/* Quick links */}
          <CommandGroup heading="Quick Links">
            <CommandItem onSelect={() => handleSelect("/admin")}>
              <ArrowRightIcon className="mr-2 h-4 w-4 text-muted-foreground" />
              <span>Admin Dashboard</span>
            </CommandItem>
            <CommandItem onSelect={() => handleSelect("/admin/users")}>
              <UserIcon className="mr-2 h-4 w-4 text-muted-foreground" />
              <span>User Management</span>
            </CommandItem>
            <CommandItem onSelect={() => handleSelect("/admin/departments")}>
              <LayersIcon className="mr-2 h-4 w-4 text-muted-foreground" />
              <span>Department Management</span>
            </CommandItem>
          </CommandGroup>

          {/* Users group */}
          {results.users.length > 0 && (
            <CommandGroup heading="Users">
              {results.users.map((user) => (
                <CommandItem
                  key={user.id}
                  onSelect={() => handleSelect(`/admin/users?q=${encodeURIComponent(user.name)}`)}
                >
                  <UserIcon className="mr-2 h-4 w-4 text-blue-500" />
                  <div className="flex flex-col">
                    <span className="font-medium">{user.name}</span>
                    <span className="text-xs text-muted-foreground">{user.email} • {user.role === 'student' ? 'Student' : user.role === 'teacher' ? 'Teacher' : 'Admin'}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {/* Exams group */}
          {results.exams.length > 0 && (
            <CommandGroup heading="Exams">
              {results.exams.map((exam) => (
                <CommandItem
                  key={exam.id}
                  onSelect={() => handleSelect(`/teacher/exams`)}
                >
                  <BookOpenIcon className="mr-2 h-4 w-4 text-purple-500" />
                  <div className="flex flex-col">
                    <span className="font-medium">{exam.title}</span>
                    <span className="text-xs text-muted-foreground">Created on {new Date(exam.starts_at).toLocaleDateString('en-US')}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {/* Departments group */}
          {results.departments.length > 0 && (
            <CommandGroup heading="Departments">
              {results.departments.map((dept) => (
                <CommandItem
                  key={dept.id}
                  onSelect={() => handleSelect(`/admin/departments`)}
                >
                  <LayersIcon className="mr-2 h-4 w-4 text-green-500" />
                  <span>{dept.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  )
}

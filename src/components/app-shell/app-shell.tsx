import { Link } from '@tanstack/react-router'
import {
  ContrastIcon,
  Home,
  LineChartIcon,
  MoonIcon,
  SearchIcon,
  SigmaIcon,
  SunIcon,
  TrendingUpIcon,
} from 'lucide-react'
import { useState } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../ui/command'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { InputGroup, InputGroupAddon } from '../ui/input-group'
import { Kbd } from '../ui/kbd'
import { Logo } from '../ui/logo'

import NavLink from './components/nav-link'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { useTheme } from '@/hooks/use-theme'

type AppShellProps = React.PropsWithChildren

export default function AppShell({ children }: AppShellProps) {
  const { theme, setTheme } = useTheme()

  const [commandOpen, setCommandOpen] = useState(false)

  useHotkeys(
    'mod+k',
    () => {
      setCommandOpen((open) => !open)
    },
    {
      preventDefault: true,
      enableOnFormTags: false,
      enableOnContentEditable: false,
    },
  )

  return (
    <SidebarProvider
      style={
        {
          '--header-height': '3rem',
        } as React.CSSProperties
      }
    >
      <Sidebar collapsible="icon" variant="floating">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link to="/">
                  <div className="flex aspect-square size-8 items-center justify-center">
                    <Logo className="size-12" />
                  </div>
                  <div className="grid flex-1 text-left text-sm/tight ">
                    <span className="truncate font-semibold">ML Explainer</span>
                    <span className="truncate text-xs text-muted-foreground">
                      Visual ML Guides
                    </span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Explainers</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <NavLink to="/" icon={<Home />}>
                  Home
                </NavLink>
                <NavLink to="/linear-regression" icon={<TrendingUpIcon />}>
                  Linear Regression
                </NavLink>
                <NavLink to="/logistic-regression" icon={<LineChartIcon />}>
                  Logistic Regression
                </NavLink>
                <NavLink to="/support-vector-machines" icon={<SigmaIcon />}>
                  Support Vector Machines
                </NavLink>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton size="lg">
                    <div className="bg-muted flex size-8 items-center justify-center rounded-lg">
                      <ContrastIcon className="size-4" />
                    </div>
                    <div className="grid flex-1 text-left text-sm/tight">
                      <span className="truncate font-medium">Theme</span>
                      <span className="truncate text-xs text-muted-foreground capitalize">
                        {theme}
                      </span>
                    </div>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-(--radix-dropdown-menu-trigger-width) min-w-48 rounded-lg"
                  side="right"
                  align="end"
                  sideOffset={4}
                >
                  <DropdownMenuItem
                    onClick={() => setTheme('light')}
                    className={theme === 'light' ? 'bg-muted' : undefined}
                  >
                    <span className="flex-1">Light</span>
                    <SunIcon className="text-muted-foreground size-4" />
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setTheme('dark')}
                    className={theme === 'dark' ? 'bg-muted' : undefined}
                  >
                    <span className="flex-1">Dark</span>
                    <MoonIcon className="text-muted-foreground size-4" />
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setTheme('system')}
                    className={theme === 'system' ? 'bg-muted' : undefined}
                  >
                    <span className="flex-1">System</span>
                    <ContrastIcon className="text-muted-foreground size-4" />
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="bg-background sticky top-0 z-50 flex h-(--header-height) shrink-0 items-center gap-4 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex-1" />
          <InputGroup
            className="w-56 cursor-pointer gap-2"
            aria-label="Search"
            role="button"
            tabIndex={0}
            onClick={() => {
              setCommandOpen(true)
            }}
          >
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <div className="text-muted-foreground flex-1 text-sm">
              Search...
            </div>
            <InputGroupAddon align="inline-end">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </InputGroupAddon>
          </InputGroup>
        </header>
        <main className="flex flex-1 flex-col overflow-y-auto">{children}</main>
      </SidebarInset>

      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Search for..." />
        <CommandList>
          <CommandEmpty>No results found</CommandEmpty>
          <CommandGroup heading="Explainers">
            <CommandItem asChild>
              <Link to="/" onClick={() => setCommandOpen(false)}>
                Home
              </Link>
            </CommandItem>
            <CommandItem asChild>
              <Link
                to="/linear-regression"
                onClick={() => setCommandOpen(false)}
              >
                Linear Regression
              </Link>
            </CommandItem>
            <CommandItem asChild>
              <Link
                to="/logistic-regression"
                onClick={() => setCommandOpen(false)}
              >
                Logistic Regression
              </Link>
            </CommandItem>
            <CommandItem asChild>
              <Link
                to="/support-vector-machines"
                onClick={() => setCommandOpen(false)}
              >
                Support Vector Machines
              </Link>
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading="Theme">
            <CommandItem
              onSelect={() => {
                setTheme('light')
                setCommandOpen(false)
              }}
            >
              Light Theme
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setTheme('dark')
                setCommandOpen(false)
              }}
            >
              Dark Theme
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setTheme('system')
                setCommandOpen(false)
              }}
            >
              System Theme
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </SidebarProvider>
  )
}

'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import type { ArtifactFile } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  FiUpload, FiX, FiCheck, FiDownload, FiGrid, FiFolder,
  FiChevronLeft, FiChevronRight, FiFile, FiImage,
  FiCopy, FiArrowLeft, FiArrowRight, FiPlus, FiLoader,
  FiLayers, FiType, FiDroplet, FiLayout, FiRepeat, FiBookOpen,
  FiCode, FiBox, FiZap, FiActivity, FiMenu, FiClock,
  FiCheckCircle, FiXCircle, FiAlertCircle
} from 'react-icons/fi'

// ============================================================
// CONSTANTS
// ============================================================

const ANALYZER_AGENT_ID = '699ebd57dface63cd8b1d74c'
const GENERATOR_AGENT_ID = '699ebd58dd80cdb173d3da3b'

const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 15%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--destructive': '0 84% 60%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 45%',
  '--border': '30 35% 88%',
  '--input': '30 30% 80%',
  '--ring': '24 95% 53%',
  '--radius': '0.875rem',
  '--sidebar-background': '30 38% 95%',
  '--sidebar-foreground': '20 40% 10%',
  '--sidebar-border': '30 35% 88%',
  '--sidebar-primary': '24 95% 53%',
  '--sidebar-primary-foreground': '30 40% 98%',
  '--sidebar-accent': '30 35% 90%',
  '--sidebar-accent-foreground': '20 40% 10%',
  '--chart-1': '24 95% 53%',
  '--chart-2': '12 80% 50%',
  '--chart-3': '35 85% 55%',
  '--chart-4': '0 70% 55%',
  '--chart-5': '45 90% 50%',
} as React.CSSProperties

// ============================================================
// TYPES
// ============================================================

interface SpacingSystem {
  base_unit?: string
  common_values?: string[]
  notes?: string
}

interface TypographyItem {
  level?: string
  font_family?: string
  font_size?: string
  font_weight?: string
  line_height?: string
  usage?: string
}

interface ColorItem {
  name?: string
  hex?: string
  category?: string
  usage?: string
}

interface ComponentItem {
  name?: string
  variants?: string[]
  count?: number
  description?: string
}

interface LayoutGrid {
  columns?: string
  gutter?: string
  margin?: string
  breakpoints?: string[]
  notes?: string
}

interface RecurringElement {
  element?: string
  pattern?: string
  frequency?: string
}

interface AnalysisResult {
  spacing_system?: SpacingSystem
  typography_scale?: TypographyItem[]
  color_palette?: ColorItem[]
  component_inventory?: ComponentItem[]
  layout_grid?: LayoutGrid
  recurring_elements?: RecurringElement[]
  summary?: string
}

interface Documentation {
  title?: string
  principles?: string[]
  color_guidelines?: string
  typography_guidelines?: string
  spacing_guidelines?: string
  component_guidelines?: string
  accessibility_notes?: string
}

interface ComponentProp {
  name?: string
  type?: string
  default_value?: string
  description?: string
}

interface LibraryComponent {
  name?: string
  category?: string
  description?: string
  variants?: string[]
  states?: string[]
  properties?: ComponentProp[]
  usage_guidelines?: string
}

interface CodeSpecs {
  css_variables?: string
  utility_classes?: string
  component_css?: string
  media_queries?: string
}

interface StyleTokens {
  colors?: string
  typography?: string
  spacing?: string
  borders?: string
  shadows?: string
  breakpoints?: string
}

interface GenerationResult {
  documentation?: Documentation
  component_library?: LibraryComponent[]
  code_specs?: CodeSpecs
  style_tokens?: StyleTokens
  summary?: string
}

interface Project {
  id: string
  name: string
  date: string
  patternCount: number
  analysis: AnalysisResult | null
  generation: GenerationResult | null
}

type Screen = 'dashboard' | 'upload' | 'generation'

// ============================================================
// SAMPLE DATA
// ============================================================

const SAMPLE_ANALYSIS: AnalysisResult = {
  spacing_system: {
    base_unit: '8px',
    common_values: ['4px', '8px', '16px', '24px', '32px', '48px', '64px'],
    notes: 'Consistent 8-point grid system used throughout. Smaller 4px values for tight component spacing, larger values for section separation.'
  },
  typography_scale: [
    { level: 'Display', font_family: 'Inter', font_size: '48px', font_weight: '700', line_height: '1.2', usage: 'Hero headings and landing sections' },
    { level: 'H1', font_family: 'Inter', font_size: '36px', font_weight: '600', line_height: '1.3', usage: 'Page titles' },
    { level: 'H2', font_family: 'Inter', font_size: '28px', font_weight: '600', line_height: '1.35', usage: 'Section headings' },
    { level: 'H3', font_family: 'Inter', font_size: '22px', font_weight: '500', line_height: '1.4', usage: 'Card titles and subsections' },
    { level: 'Body', font_family: 'Inter', font_size: '16px', font_weight: '400', line_height: '1.55', usage: 'Primary body text' },
    { level: 'Caption', font_family: 'Inter', font_size: '13px', font_weight: '400', line_height: '1.5', usage: 'Secondary text, labels, metadata' },
  ],
  color_palette: [
    { name: 'Primary Blue', hex: '#2563EB', category: 'Primary', usage: 'CTAs, links, active states' },
    { name: 'Deep Navy', hex: '#1E293B', category: 'Neutral', usage: 'Primary text, headings' },
    { name: 'Slate Gray', hex: '#64748B', category: 'Neutral', usage: 'Secondary text, placeholders' },
    { name: 'Success Green', hex: '#16A34A', category: 'Semantic', usage: 'Success states, confirmations' },
    { name: 'Warning Amber', hex: '#D97706', category: 'Semantic', usage: 'Warning states, alerts' },
    { name: 'Error Red', hex: '#DC2626', category: 'Semantic', usage: 'Error states, destructive actions' },
    { name: 'Light Background', hex: '#F8FAFC', category: 'Surface', usage: 'Page backgrounds' },
    { name: 'Card White', hex: '#FFFFFF', category: 'Surface', usage: 'Card and container backgrounds' },
  ],
  component_inventory: [
    { name: 'Button', variants: ['Primary', 'Secondary', 'Ghost', 'Destructive', 'Icon-only'], count: 47, description: 'Multi-variant button with consistent border-radius and padding scale' },
    { name: 'Card', variants: ['Default', 'Interactive', 'Elevated', 'Outlined'], count: 32, description: 'Content container with rounded corners and shadow variations' },
    { name: 'Input', variants: ['Text', 'Search', 'Textarea', 'Select'], count: 28, description: 'Form input fields with label, helper text, and error state patterns' },
    { name: 'Navigation Bar', variants: ['Top', 'Side', 'Mobile Bottom'], count: 8, description: 'Primary navigation with responsive breakpoint adaptations' },
    { name: 'Badge', variants: ['Status', 'Count', 'Label'], count: 19, description: 'Small inline indicators for status, counts, and categorization' },
  ],
  layout_grid: {
    columns: '12',
    gutter: '24px',
    margin: '32px',
    breakpoints: ['320px (mobile)', '768px (tablet)', '1024px (desktop)', '1440px (wide)'],
    notes: '12-column grid with consistent gutter spacing. Content max-width 1280px centered on wide screens.'
  },
  recurring_elements: [
    { element: 'Border Radius', pattern: '8px for small, 12px for medium, 16px for large containers', frequency: 'Universal' },
    { element: 'Shadow System', pattern: 'Three-tier: sm (cards), md (dropdowns), lg (modals)', frequency: 'High' },
    { element: 'Icon Style', pattern: 'Outlined icons at 20px default, 24px for navigation', frequency: 'High' },
    { element: 'Divider Pattern', pattern: '1px solid with 8% opacity neutral color', frequency: 'Medium' },
  ],
  summary: '## Design Pattern Analysis Summary\n\nThe analyzed designs follow a **modern, clean SaaS aesthetic** with strong consistency across components. Key findings:\n\n- **8-point grid system** provides excellent vertical rhythm\n- **Inter font family** used exclusively with a well-defined 6-level type scale\n- **Color palette** is restrained with clear semantic assignments\n- **Component inventory** shows 5 primary component families with multiple well-defined variants\n- **Responsive approach** uses 4 breakpoints with mobile-first patterns\n\nOverall design maturity: **High** - ready for systematic design system extraction.'
}

const SAMPLE_GENERATION: GenerationResult = {
  documentation: {
    title: 'Enterprise SaaS Design System v1.0',
    principles: [
      'Consistency: Every interaction should feel familiar and predictable',
      'Accessibility: All components must meet WCAG 2.1 AA standards',
      'Performance: Visual weight should guide attention without overwhelming',
      'Scalability: Patterns must adapt across screen sizes and contexts',
      'Simplicity: Reduce cognitive load through clear visual hierarchy'
    ],
    color_guidelines: '## Color Usage\n\nThe color system uses a constrained palette with clear semantic meaning.\n\n- **Primary Blue (#2563EB)**: Reserved for primary CTAs, active navigation, and interactive elements. Never use for decorative purposes.\n- **Neutrals**: Use Deep Navy for headings, Slate Gray for body text. Maintain minimum 4.5:1 contrast ratio.\n- **Semantics**: Green for success, Amber for warnings, Red for errors. Always pair with icons and text labels.',
    typography_guidelines: '## Typography System\n\nInter is the sole typeface, providing excellent readability across sizes.\n\n- **Display (48px)**: Use sparingly for hero content only\n- **H1-H3**: Progressive reduction following modular scale\n- **Body (16px)**: Optimized for reading with 1.55 line-height\n- **Caption (13px)**: For metadata and secondary information\n\nAlways maintain line-length between 45-75 characters for optimal readability.',
    spacing_guidelines: '## Spacing Scale\n\nBased on 8px base unit with multiples:\n\n- **4px**: Tight spacing within components (icon-to-text)\n- **8px**: Default internal padding\n- **16px**: Component internal spacing\n- **24px**: Between related components\n- **32px**: Section margins\n- **48px-64px**: Major section separation',
    component_guidelines: '## Component Usage\n\n### Buttons\n- Primary: One per visible viewport for main CTA\n- Secondary: Supporting actions, always lower visual weight\n- Ghost: Tertiary actions, typically in toolbars\n\n### Cards\n- Default for content grouping\n- Interactive variant adds hover state elevation\n- Max 3 levels of card nesting\n\n### Inputs\n- Always include visible labels (no placeholder-only)\n- Error states must include descriptive message\n- Group related inputs with consistent spacing',
    accessibility_notes: '## Accessibility Requirements\n\n- All interactive elements must be keyboard navigable\n- Minimum touch target size: 44x44px\n- Color contrast: 4.5:1 for normal text, 3:1 for large text\n- Focus indicators: 2px ring with primary color\n- Motion: Respect prefers-reduced-motion\n- Screen readers: All images have alt text, form inputs have labels'
  },
  component_library: [
    {
      name: 'Button',
      category: 'Interactive',
      description: 'Primary interactive element for user actions. Supports multiple variants for action hierarchy.',
      variants: ['Primary', 'Secondary', 'Ghost', 'Destructive', 'Icon-only'],
      states: ['Default', 'Hover', 'Active', 'Focused', 'Disabled', 'Loading'],
      properties: [
        { name: 'variant', type: 'enum', default_value: 'primary', description: 'Visual style variant' },
        { name: 'size', type: 'enum', default_value: 'medium', description: 'Size: small, medium, large' },
        { name: 'disabled', type: 'boolean', default_value: 'false', description: 'Disable interaction' },
        { name: 'loading', type: 'boolean', default_value: 'false', description: 'Show loading spinner' },
        { name: 'icon', type: 'ReactNode', default_value: 'undefined', description: 'Optional leading icon' },
      ],
      usage_guidelines: 'Use primary variant for the single most important action per viewport. Limit to one primary button per visible area. Use secondary for supporting actions.'
    },
    {
      name: 'Card',
      category: 'Layout',
      description: 'Content container that groups related information with consistent styling.',
      variants: ['Default', 'Interactive', 'Elevated', 'Outlined'],
      states: ['Default', 'Hover (interactive)', 'Selected'],
      properties: [
        { name: 'variant', type: 'enum', default_value: 'default', description: 'Visual style variant' },
        { name: 'padding', type: 'enum', default_value: 'medium', description: 'Internal padding: small, medium, large' },
        { name: 'onClick', type: 'function', default_value: 'undefined', description: 'Click handler for interactive variant' },
      ],
      usage_guidelines: 'Use for grouping related content. Avoid nesting more than 3 levels deep. Interactive cards should have clear hover feedback.'
    },
    {
      name: 'Input',
      category: 'Form',
      description: 'Text input field with built-in label, helper text, and validation support.',
      variants: ['Text', 'Search', 'Textarea', 'Select'],
      states: ['Default', 'Focused', 'Filled', 'Error', 'Disabled'],
      properties: [
        { name: 'label', type: 'string', default_value: 'required', description: 'Visible label text' },
        { name: 'placeholder', type: 'string', default_value: '""', description: 'Placeholder text' },
        { name: 'error', type: 'string', default_value: 'undefined', description: 'Error message text' },
        { name: 'helperText', type: 'string', default_value: 'undefined', description: 'Helper description below input' },
        { name: 'required', type: 'boolean', default_value: 'false', description: 'Mark as required field' },
      ],
      usage_guidelines: 'Always use visible labels. Never rely on placeholder text alone. Show error messages inline below the input field.'
    },
  ],
  code_specs: {
    css_variables: ':root {\n  /* Colors */\n  --color-primary: #2563EB;\n  --color-primary-hover: #1D4ED8;\n  --color-text-primary: #1E293B;\n  --color-text-secondary: #64748B;\n  --color-success: #16A34A;\n  --color-warning: #D97706;\n  --color-error: #DC2626;\n  --color-bg-primary: #F8FAFC;\n  --color-bg-card: #FFFFFF;\n  --color-border: rgba(30, 41, 59, 0.08);\n\n  /* Typography */\n  --font-family: "Inter", sans-serif;\n  --font-size-display: 48px;\n  --font-size-h1: 36px;\n  --font-size-h2: 28px;\n  --font-size-h3: 22px;\n  --font-size-body: 16px;\n  --font-size-caption: 13px;\n\n  /* Spacing */\n  --space-1: 4px;\n  --space-2: 8px;\n  --space-3: 16px;\n  --space-4: 24px;\n  --space-5: 32px;\n  --space-6: 48px;\n  --space-7: 64px;\n\n  /* Borders & Shadows */\n  --radius-sm: 8px;\n  --radius-md: 12px;\n  --radius-lg: 16px;\n  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);\n  --shadow-md: 0 4px 6px rgba(0,0,0,0.07);\n  --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);\n}',
    utility_classes: '.text-display { font-size: var(--font-size-display); font-weight: 700; line-height: 1.2; }\n.text-h1 { font-size: var(--font-size-h1); font-weight: 600; line-height: 1.3; }\n.text-h2 { font-size: var(--font-size-h2); font-weight: 600; line-height: 1.35; }\n.text-h3 { font-size: var(--font-size-h3); font-weight: 500; line-height: 1.4; }\n.text-body { font-size: var(--font-size-body); font-weight: 400; line-height: 1.55; }\n.text-caption { font-size: var(--font-size-caption); font-weight: 400; line-height: 1.5; }\n\n.shadow-card { box-shadow: var(--shadow-sm); }\n.shadow-dropdown { box-shadow: var(--shadow-md); }\n.shadow-modal { box-shadow: var(--shadow-lg); }\n\n.rounded-sm { border-radius: var(--radius-sm); }\n.rounded-md { border-radius: var(--radius-md); }\n.rounded-lg { border-radius: var(--radius-lg); }',
    component_css: '.btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: var(--space-2);\n  padding: 10px 20px;\n  border-radius: var(--radius-sm);\n  font-weight: 500;\n  font-size: var(--font-size-body);\n  transition: all 150ms ease;\n  cursor: pointer;\n}\n\n.btn-primary {\n  background: var(--color-primary);\n  color: white;\n}\n.btn-primary:hover {\n  background: var(--color-primary-hover);\n}\n\n.card {\n  background: var(--color-bg-card);\n  border-radius: var(--radius-md);\n  box-shadow: var(--shadow-sm);\n  padding: var(--space-4);\n}\n\n.input {\n  width: 100%;\n  padding: 10px 14px;\n  border: 1px solid var(--color-border);\n  border-radius: var(--radius-sm);\n  font-size: var(--font-size-body);\n  transition: border-color 150ms ease;\n}\n.input:focus {\n  outline: none;\n  border-color: var(--color-primary);\n  box-shadow: 0 0 0 3px rgba(37,99,235,0.1);\n}',
    media_queries: '@media (max-width: 768px) {\n  .grid-12 { grid-template-columns: repeat(4, 1fr); }\n  .text-display { font-size: 32px; }\n  .text-h1 { font-size: 28px; }\n  .container { padding: 0 16px; }\n}\n\n@media (max-width: 1024px) {\n  .grid-12 { grid-template-columns: repeat(8, 1fr); }\n  .sidebar { display: none; }\n}\n\n@media (min-width: 1440px) {\n  .container { max-width: 1280px; margin: 0 auto; }\n}'
  },
  style_tokens: {
    colors: '{\n  "primary": {\n    "50": "#EFF6FF",\n    "100": "#DBEAFE",\n    "500": "#2563EB",\n    "600": "#1D4ED8",\n    "700": "#1E40AF"\n  },\n  "neutral": {\n    "50": "#F8FAFC",\n    "100": "#F1F5F9",\n    "300": "#CBD5E1",\n    "500": "#64748B",\n    "700": "#334155",\n    "900": "#1E293B"\n  },\n  "semantic": {\n    "success": "#16A34A",\n    "warning": "#D97706",\n    "error": "#DC2626"\n  }\n}',
    typography: '{\n  "fontFamily": "Inter, -apple-system, BlinkMacSystemFont, sans-serif",\n  "scale": {\n    "display": { "size": 48, "weight": 700, "lineHeight": 1.2 },\n    "h1": { "size": 36, "weight": 600, "lineHeight": 1.3 },\n    "h2": { "size": 28, "weight": 600, "lineHeight": 1.35 },\n    "h3": { "size": 22, "weight": 500, "lineHeight": 1.4 },\n    "body": { "size": 16, "weight": 400, "lineHeight": 1.55 },\n    "caption": { "size": 13, "weight": 400, "lineHeight": 1.5 }\n  }\n}',
    spacing: '{\n  "base": 8,\n  "scale": {\n    "1": 4,\n    "2": 8,\n    "3": 16,\n    "4": 24,\n    "5": 32,\n    "6": 48,\n    "7": 64\n  }\n}',
    borders: '{\n  "radius": {\n    "sm": "8px",\n    "md": "12px",\n    "lg": "16px",\n    "full": "9999px"\n  },\n  "width": {\n    "thin": "1px",\n    "medium": "2px"\n  },\n  "color": "rgba(30, 41, 59, 0.08)"\n}',
    shadows: '{\n  "sm": "0 1px 2px rgba(0,0,0,0.05)",\n  "md": "0 4px 6px rgba(0,0,0,0.07)",\n  "lg": "0 10px 15px rgba(0,0,0,0.1)",\n  "xl": "0 20px 25px rgba(0,0,0,0.12)"\n}',
    breakpoints: '{\n  "mobile": "320px",\n  "tablet": "768px",\n  "desktop": "1024px",\n  "wide": "1440px"\n}'
  },
  summary: '## Generation Complete\n\nAll design system deliverables have been generated successfully:\n\n- **Documentation**: Complete design system guide with principles and accessibility notes\n- **Component Library**: 3 fully specified components with variants, states, and props\n- **Code Specs**: Production-ready CSS variables, utilities, component styles, and media queries\n- **Style Tokens**: JSON token definitions for colors, typography, spacing, borders, shadows, and breakpoints\n\nReady for implementation.'
}

// ============================================================
// HELPERS
// ============================================================

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getFileIcon(fileName: string) {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? ''
  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(ext)) return <FiImage className="w-4 h-4" />
  return <FiFile className="w-4 h-4" />
}

// ============================================================
// GLASS CARD
// ============================================================

function GlassCard({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div
      className={cn('rounded-[0.875rem] border border-white/[0.18] bg-white/75 backdrop-blur-[16px] shadow-md', className)}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

// ============================================================
// SIDEBAR
// ============================================================

function AppSidebar({ currentScreen, onNavigate, collapsed, onToggle }: {
  currentScreen: Screen
  onNavigate: (s: Screen) => void
  collapsed: boolean
  onToggle: () => void
}) {
  const navItems: { id: Screen; icon: React.ReactNode; label: string }[] = [
    { id: 'dashboard', icon: <FiGrid className="w-5 h-5" />, label: 'Dashboard' },
    { id: 'upload', icon: <FiUpload className="w-5 h-5" />, label: 'New Analysis' },
  ]

  return (
    <div className={cn(
      'fixed left-0 top-0 h-full z-30 flex flex-col transition-all duration-300',
      'border-r border-white/[0.18] bg-white/60 backdrop-blur-[16px] shadow-lg',
      collapsed ? 'w-16' : 'w-60'
    )}>
      <div className="flex items-center justify-between p-4 min-h-[64px]">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <FiLayers className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground tracking-[-0.01em]">DesignFlow</span>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mx-auto">
            <FiLayers className="w-4 h-4 text-primary-foreground" />
          </div>
        )}
      </div>

      <button
        onClick={onToggle}
        className="absolute -right-3 top-[72px] w-6 h-6 rounded-full bg-card border border-border shadow-sm flex items-center justify-center hover:bg-secondary transition-colors z-40"
      >
        {collapsed ? <FiChevronRight className="w-3 h-3" /> : <FiChevronLeft className="w-3 h-3" />}
      </button>

      <nav className="flex-1 px-2 pt-4 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-sm',
              currentScreen === item.id
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-border/50">
        {!collapsed && (
          <div className="text-xs text-muted-foreground">
            <p className="font-medium text-foreground mb-0.5">DesignFlow</p>
            <p>AI Design Pattern Analysis</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// DASHBOARD SCREEN
// ============================================================

function DashboardScreen({ projects, onNewAnalysis, onLoadProject, sampleMode }: {
  projects: Project[]
  onNewAnalysis: () => void
  onLoadProject: (p: Project) => void
  sampleMode: boolean
}) {
  const displayProjects = sampleMode ? [
    { id: '1', name: 'Mobile App Redesign', date: '2026-02-20T10:00:00Z', patternCount: 8, analysis: null, generation: null },
    { id: '2', name: 'Dashboard UI Kit', date: '2026-02-18T14:30:00Z', patternCount: 12, analysis: null, generation: null },
    { id: '3', name: 'E-Commerce Pattern Library', date: '2026-02-15T09:15:00Z', patternCount: 15, analysis: null, generation: null },
  ] : projects

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-[-0.01em] text-foreground">Welcome to DesignFlow</h1>
        <p className="text-muted-foreground mt-2 text-base leading-relaxed">
          AI-powered design pattern analysis and template generation
        </p>
      </div>

      <GlassCard className="p-8">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1">
            <h2 className="text-xl font-semibold mb-2">Start a New Analysis</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Upload your design files (screenshots, mockups, PDFs) and let AI identify recurring
              patterns, typography scales, color palettes, and component structures.
            </p>
          </div>
          <Button onClick={onNewAnalysis} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 gap-2">
            <FiPlus className="w-5 h-5" />
            New Analysis
          </Button>
        </div>
      </GlassCard>

      <div>
        <h2 className="text-lg font-semibold mb-4">Recent Projects</h2>
        {displayProjects.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <FiFolder className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-medium text-foreground mb-2">No projects yet</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Start your first analysis to build your design pattern library.
            </p>
            <Button onClick={onNewAnalysis} variant="outline" className="gap-2">
              <FiPlus className="w-4 h-4" />
              Create First Project
            </Button>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProjects.map((project) => (
              <GlassCard
                key={project.id}
                className="p-6 cursor-pointer hover:shadow-lg transition-shadow duration-200"
                onClick={() => onLoadProject(project)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FiLayers className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {project.patternCount} patterns
                  </Badge>
                </div>
                <h3 className="font-semibold text-foreground mb-1">{project.name}</h3>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <FiClock className="w-3 h-3" />
                  {new Date(project.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// CODE BLOCK
// ============================================================

function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-lg border border-border/50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-secondary/50 border-b border-border/30">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {copied ? <FiCheck className="w-3.5 h-3.5 text-green-600" /> : <FiCopy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <ScrollArea className="max-h-[400px]">
        <pre className="p-4 text-xs font-mono text-foreground whitespace-pre-wrap break-words leading-relaxed">
          {code}
        </pre>
      </ScrollArea>
    </div>
  )
}

// ============================================================
// AGENT STATUS PANEL
// ============================================================

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: ANALYZER_AGENT_ID, name: 'Design Pattern Analyzer', purpose: 'Extracts spacing, typography, color, and component patterns from design files' },
    { id: GENERATOR_AGENT_ID, name: 'Template & Asset Generator', purpose: 'Generates documentation, components, code specs, and style tokens' },
  ]

  return (
    <GlassCard className="p-4 mt-8">
      <div className="flex items-center gap-2 mb-3">
        <FiActivity className="w-4 h-4 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Agents</span>
      </div>
      <div className="space-y-2">
        {agents.map((agent) => (
          <div key={agent.id} className="flex items-center gap-3 py-1.5">
            <div className={cn(
              'w-2 h-2 rounded-full flex-shrink-0',
              activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'
            )} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-foreground truncate">{agent.name}</p>
              <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
            </div>
            {activeAgentId === agent.id && (
              <Badge variant="secondary" className="text-[10px] flex-shrink-0">Active</Badge>
            )}
          </div>
        ))}
      </div>
    </GlassCard>
  )
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class PageErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function Page() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard')
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [assetIds, setAssetIds] = useState<string[]>([])
  const [contextNotes, setContextNotes] = useState('')
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [generationResult, setGenerationResult] = useState<GenerationResult | null>(null)
  const [artifactFiles, setArtifactFiles] = useState<ArtifactFile[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [confirmedPatterns, setConfirmedPatterns] = useState<Record<string, boolean>>({})
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState('')

  // Upload state
  const [isDragOver, setIsDragOver] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load projects from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('designflow-projects')
      if (stored) {
        setProjects(JSON.parse(stored))
      }
    } catch {
      // ignore parse error
    }
  }, [])

  const saveProject = useCallback((name: string, analysis: AnalysisResult | null, generation: GenerationResult | null) => {
    const newProject: Project = {
      id: Date.now().toString(),
      name,
      date: new Date().toISOString(),
      patternCount: Array.isArray(analysis?.color_palette) ? analysis.color_palette.length : 0,
      analysis,
      generation,
    }
    setProjects(prev => {
      const updated = [newProject, ...prev]
      try {
        localStorage.setItem('designflow-projects', JSON.stringify(updated))
      } catch {
        // ignore storage error
      }
      return updated
    })
  }, [])

  const handleNewAnalysis = () => {
    setUploadedFiles([])
    setAssetIds([])
    setContextNotes('')
    setAnalysisResult(null)
    setGenerationResult(null)
    setArtifactFiles([])
    setConfirmedPatterns({})
    setStatusMessage('')
    setCurrentScreen('upload')
  }

  const handleLoadProject = (project: Project) => {
    if (project.generation) {
      setGenerationResult(project.generation)
      setCurrentScreen('generation')
    } else if (project.analysis) {
      setAnalysisResult(project.analysis)
      initConfirmedPatterns(project.analysis)
      setCurrentScreen('upload')
    }
  }

  const initConfirmedPatterns = (data: AnalysisResult) => {
    const patterns: Record<string, boolean> = {}
    if (data.spacing_system) patterns['spacing_system'] = true
    if (Array.isArray(data.typography_scale)) data.typography_scale.forEach((_, i) => { patterns[`typography_${i}`] = true })
    if (Array.isArray(data.color_palette)) data.color_palette.forEach((_, i) => { patterns[`color_${i}`] = true })
    if (Array.isArray(data.component_inventory)) data.component_inventory.forEach((_, i) => { patterns[`component_${i}`] = true })
    if (data.layout_grid) patterns['layout_grid'] = true
    if (Array.isArray(data.recurring_elements)) data.recurring_elements.forEach((_, i) => { patterns[`recurring_${i}`] = true })
    setConfirmedPatterns(patterns)
  }

  const handleGoToGeneration = () => {
    const effectiveAnalysis = sampleMode && !analysisResult ? SAMPLE_ANALYSIS : analysisResult
    if (effectiveAnalysis) {
      const name = `Analysis ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
      saveProject(name, effectiveAnalysis, null)
    }
    setCurrentScreen('generation')
  }

  // ---- Upload handlers ----
  const handleFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files)
    const validFiles = fileArray.filter(f => {
      const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
      return ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'pdf'].includes(ext)
    })
    if (validFiles.length === 0) {
      setStatusMessage('Please upload PNG, JPG, or PDF files.')
      return
    }
    setUploadedFiles(prev => [...prev, ...validFiles])
    setIsUploading(true)
    setStatusMessage('Uploading files...')
    try {
      const uploadResult = await uploadFiles(validFiles)
      if (uploadResult.success && Array.isArray(uploadResult.asset_ids)) {
        setAssetIds(prev => [...prev, ...uploadResult.asset_ids])
        setStatusMessage(`${validFiles.length} file(s) uploaded successfully.`)
      } else {
        setStatusMessage('Upload failed. Please try again.')
      }
    } catch {
      setStatusMessage('Upload error. Please try again.')
    }
    setIsUploading(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
    setAssetIds(prev => prev.filter((_, i) => i !== index))
  }

  // ---- Analysis handler ----
  const handleAnalyze = async () => {
    setIsAnalyzing(true)
    setActiveAgentId(ANALYZER_AGENT_ID)
    setStatusMessage('Analyzing design patterns...')
    try {
      const message = `Analyze the uploaded design files and extract all recurring design patterns including spacing, typography, colors, components, layout grids, and recurring visual elements. ${contextNotes ? `Context: ${contextNotes}` : ''}`
      const result = await callAIAgent(message, ANALYZER_AGENT_ID, { assets: assetIds })
      if (result.success && result.response?.result) {
        const data = result.response.result as AnalysisResult
        setAnalysisResult(data)
        initConfirmedPatterns(data)
        setStatusMessage('Analysis complete! Review the patterns below.')
      } else {
        setStatusMessage(result?.error ?? 'Analysis returned no results. Please try again.')
      }
    } catch {
      setStatusMessage('Analysis failed. Please try again.')
    }
    setIsAnalyzing(false)
    setActiveAgentId(null)
  }

  // ---- Generation handler ----
  const handleGenerate = async () => {
    const sourceData = sampleMode && !analysisResult ? SAMPLE_ANALYSIS : analysisResult
    if (!sourceData) return
    setIsGenerating(true)
    setActiveAgentId(GENERATOR_AGENT_ID)
    setStatusMessage('Generating design system assets...')
    try {
      const confirmedAnalysis: Record<string, unknown> = {}
      if (confirmedPatterns['spacing_system'] && sourceData?.spacing_system) {
        confirmedAnalysis.spacing_system = sourceData.spacing_system
      }
      if (sourceData?.layout_grid && confirmedPatterns['layout_grid']) {
        confirmedAnalysis.layout_grid = sourceData.layout_grid
      }
      const confirmedTypography = Array.isArray(sourceData?.typography_scale)
        ? sourceData.typography_scale.filter((_, i) => confirmedPatterns[`typography_${i}`])
        : []
      if (confirmedTypography.length > 0) confirmedAnalysis.typography_scale = confirmedTypography
      const confirmedColors = Array.isArray(sourceData?.color_palette)
        ? sourceData.color_palette.filter((_, i) => confirmedPatterns[`color_${i}`])
        : []
      if (confirmedColors.length > 0) confirmedAnalysis.color_palette = confirmedColors
      const confirmedComponents = Array.isArray(sourceData?.component_inventory)
        ? sourceData.component_inventory.filter((_, i) => confirmedPatterns[`component_${i}`])
        : []
      if (confirmedComponents.length > 0) confirmedAnalysis.component_inventory = confirmedComponents
      const confirmedRecurring = Array.isArray(sourceData?.recurring_elements)
        ? sourceData.recurring_elements.filter((_, i) => confirmedPatterns[`recurring_${i}`])
        : []
      if (confirmedRecurring.length > 0) confirmedAnalysis.recurring_elements = confirmedRecurring

      const message = `Generate comprehensive design system deliverables based on the following confirmed pattern analysis:\n${JSON.stringify(confirmedAnalysis, null, 2)}`
      const result = await callAIAgent(message, GENERATOR_AGENT_ID)
      if (result.success && result?.response?.result) {
        setGenerationResult(result.response.result as GenerationResult)
        setStatusMessage('Generation complete!')
      } else {
        setStatusMessage(result?.error ?? 'Generation failed. Please try again.')
      }
      const moduleFiles = result?.module_outputs?.artifact_files
      if (Array.isArray(moduleFiles)) {
        setArtifactFiles(moduleFiles)
      }
    } catch {
      setStatusMessage('Generation error. Please try again.')
    }
    setIsGenerating(false)
    setActiveAgentId(null)
  }

  const togglePattern = (key: string) => {
    setConfirmedPatterns(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const confirmedCount = Object.values(confirmedPatterns).filter(Boolean).length
  const totalCount = Object.keys(confirmedPatterns).length

  // Sample mode patterns init
  useEffect(() => {
    if (sampleMode && !analysisResult && Object.keys(confirmedPatterns).length === 0) {
      initConfirmedPatterns(SAMPLE_ANALYSIS)
    }
  }, [sampleMode, analysisResult, confirmedPatterns])

  // Determine what to display
  const displayAnalysis = sampleMode && !analysisResult ? SAMPLE_ANALYSIS : analysisResult
  const displayGeneration = sampleMode && !generationResult ? SAMPLE_GENERATION : generationResult

  // ---- Render: Upload Screen ----
  const renderUploadPhase = () => (
    <>
      <GlassCard className="p-0 overflow-hidden">
        <div
          className={cn(
            'p-12 text-center border-2 border-dashed rounded-[0.875rem] transition-colors duration-200 cursor-pointer',
            isDragOver ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/50'
          )}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".png,.jpg,.jpeg,.gif,.svg,.webp,.pdf"
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <FiUpload className="w-7 h-7 text-primary" />
          </div>
          <p className="font-medium text-foreground mb-1">
            {isDragOver ? 'Drop files here' : 'Drag and drop files or click to browse'}
          </p>
          <p className="text-sm text-muted-foreground">
            PNG, JPG, PDF -- up to 20 files
          </p>
        </div>
      </GlassCard>

      {uploadedFiles.length > 0 && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-sm text-foreground">
              Uploaded Files ({uploadedFiles.length})
            </h3>
            {isUploading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FiLoader className="w-4 h-4 animate-spin" />
                Uploading...
              </div>
            )}
          </div>
          <div className="space-y-2">
            {uploadedFiles.map((file, i) => (
              <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg bg-secondary/50">
                <div className="flex items-center gap-3">
                  {getFileIcon(file.name)}
                  <span className="text-sm text-foreground truncate max-w-[200px]">{file.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB
                  </span>
                </div>
                <button
                  onClick={() => handleRemoveFile(i)}
                  className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      <GlassCard className="p-6">
        <Label htmlFor="context-notes" className="text-sm font-medium text-foreground mb-2 block">
          Context Notes (optional)
        </Label>
        <Textarea
          id="context-notes"
          placeholder="e.g., Focus on mobile patterns, Enterprise dashboard, Ignore footer section..."
          value={contextNotes}
          onChange={(e) => setContextNotes(e.target.value)}
          rows={3}
          className="bg-white/50 border-border/50 focus:border-primary/50"
        />
      </GlassCard>

      <div className="flex items-center justify-between">
        {statusMessage && (
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
            {statusMessage}
          </p>
        )}
        <div className="ml-auto">
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing || (assetIds.length === 0 && !sampleMode)}
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 px-8"
          >
            {isAnalyzing ? (
              <>
                <FiLoader className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <FiZap className="w-5 h-5" />
                Analyze Patterns
              </>
            )}
          </Button>
        </div>
      </div>
    </>
  )

  // ---- Render: Analysis Results ----
  const renderAnalysisResults = () => {
    if (!displayAnalysis) return null
    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Spacing System */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FiLayout className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">Spacing System</h3>
              </div>
              <button
                onClick={() => togglePattern('spacing_system')}
                className={cn(
                  'p-1.5 rounded-lg transition-colors',
                  confirmedPatterns['spacing_system']
                    ? 'bg-green-100 text-green-600 hover:bg-green-200'
                    : 'bg-red-100 text-red-500 hover:bg-red-200'
                )}
              >
                {confirmedPatterns['spacing_system'] ? <FiCheck className="w-4 h-4" /> : <FiX className="w-4 h-4" />}
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Base Unit</span>
                <p className="text-sm font-medium">{displayAnalysis?.spacing_system?.base_unit ?? 'N/A'}</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Common Values</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {Array.isArray(displayAnalysis?.spacing_system?.common_values) &&
                    displayAnalysis.spacing_system.common_values.map((val, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{val}</Badge>
                    ))
                  }
                </div>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Notes</span>
                <p className="text-sm text-muted-foreground mt-0.5">{displayAnalysis?.spacing_system?.notes ?? ''}</p>
              </div>
            </div>
          </GlassCard>

          {/* Layout Grid */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FiGrid className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">Layout Grid</h3>
              </div>
              <button
                onClick={() => togglePattern('layout_grid')}
                className={cn(
                  'p-1.5 rounded-lg transition-colors',
                  confirmedPatterns['layout_grid']
                    ? 'bg-green-100 text-green-600 hover:bg-green-200'
                    : 'bg-red-100 text-red-500 hover:bg-red-200'
                )}
              >
                {confirmedPatterns['layout_grid'] ? <FiCheck className="w-4 h-4" /> : <FiX className="w-4 h-4" />}
              </button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">Columns</span>
                  <p className="text-sm font-medium">{displayAnalysis?.layout_grid?.columns ?? 'N/A'}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">Gutter</span>
                  <p className="text-sm font-medium">{displayAnalysis?.layout_grid?.gutter ?? 'N/A'}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">Margin</span>
                  <p className="text-sm font-medium">{displayAnalysis?.layout_grid?.margin ?? 'N/A'}</p>
                </div>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Breakpoints</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {Array.isArray(displayAnalysis?.layout_grid?.breakpoints) &&
                    displayAnalysis.layout_grid.breakpoints.map((bp, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{bp}</Badge>
                    ))
                  }
                </div>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Notes</span>
                <p className="text-sm text-muted-foreground mt-0.5">{displayAnalysis?.layout_grid?.notes ?? ''}</p>
              </div>
            </div>
          </GlassCard>

          {/* Typography Scale */}
          <GlassCard className="p-6 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <FiType className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Typography Scale</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left py-2 px-2 text-xs text-muted-foreground font-medium uppercase tracking-wider">Level</th>
                    <th className="text-left py-2 px-2 text-xs text-muted-foreground font-medium uppercase tracking-wider">Font</th>
                    <th className="text-left py-2 px-2 text-xs text-muted-foreground font-medium uppercase tracking-wider">Size</th>
                    <th className="text-left py-2 px-2 text-xs text-muted-foreground font-medium uppercase tracking-wider">Weight</th>
                    <th className="text-left py-2 px-2 text-xs text-muted-foreground font-medium uppercase tracking-wider">Line Height</th>
                    <th className="text-left py-2 px-2 text-xs text-muted-foreground font-medium uppercase tracking-wider">Usage</th>
                    <th className="text-right py-2 px-2 text-xs text-muted-foreground font-medium uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(displayAnalysis?.typography_scale) &&
                    displayAnalysis.typography_scale.map((item, i) => (
                      <tr key={i} className="border-b border-border/30 last:border-0">
                        <td className="py-2.5 px-2 font-medium">{item?.level ?? ''}</td>
                        <td className="py-2.5 px-2 text-muted-foreground">{item?.font_family ?? ''}</td>
                        <td className="py-2.5 px-2">{item?.font_size ?? ''}</td>
                        <td className="py-2.5 px-2">{item?.font_weight ?? ''}</td>
                        <td className="py-2.5 px-2">{item?.line_height ?? ''}</td>
                        <td className="py-2.5 px-2 text-muted-foreground text-xs">{item?.usage ?? ''}</td>
                        <td className="py-2.5 px-2 text-right">
                          <button
                            onClick={() => togglePattern(`typography_${i}`)}
                            className={cn(
                              'p-1 rounded transition-colors',
                              confirmedPatterns[`typography_${i}`]
                                ? 'text-green-600 hover:bg-green-100'
                                : 'text-red-500 hover:bg-red-100'
                            )}
                          >
                            {confirmedPatterns[`typography_${i}`] ? <FiCheckCircle className="w-4 h-4" /> : <FiXCircle className="w-4 h-4" />}
                          </button>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          </GlassCard>

          {/* Color Palette */}
          <GlassCard className="p-6 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <FiDroplet className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Color Palette</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Array.isArray(displayAnalysis?.color_palette) &&
                displayAnalysis.color_palette.map((color, i) => (
                  <div key={i} className="relative">
                    <div className="flex items-start justify-between mb-1">
                      <div className="flex-1 min-w-0">
                        <div
                          className="w-full h-16 rounded-lg border border-border/30 mb-2 shadow-sm"
                          style={{ backgroundColor: color?.hex ?? '#ccc' }}
                        />
                        <p className="text-sm font-medium text-foreground truncate">{color?.name ?? ''}</p>
                        <p className="text-xs text-muted-foreground font-mono">{color?.hex ?? ''}</p>
                        <Badge variant="outline" className="text-[10px] mt-1">{color?.category ?? ''}</Badge>
                        <p className="text-xs text-muted-foreground mt-1">{color?.usage ?? ''}</p>
                      </div>
                      <button
                        onClick={() => togglePattern(`color_${i}`)}
                        className={cn(
                          'p-1 rounded transition-colors ml-1 flex-shrink-0',
                          confirmedPatterns[`color_${i}`]
                            ? 'text-green-600 hover:bg-green-100'
                            : 'text-red-500 hover:bg-red-100'
                        )}
                      >
                        {confirmedPatterns[`color_${i}`] ? <FiCheckCircle className="w-3.5 h-3.5" /> : <FiXCircle className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                ))
              }
            </div>
          </GlassCard>

          {/* Component Inventory */}
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <FiBox className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Component Inventory</h3>
            </div>
            <div className="space-y-4">
              {Array.isArray(displayAnalysis?.component_inventory) &&
                displayAnalysis.component_inventory.map((comp, i) => (
                  <div key={i} className="p-3 rounded-lg bg-secondary/30 border border-border/30">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{comp?.name ?? ''}</span>
                        <Badge variant="secondary" className="text-[10px]">{comp?.count ?? 0}x</Badge>
                      </div>
                      <button
                        onClick={() => togglePattern(`component_${i}`)}
                        className={cn(
                          'p-1 rounded transition-colors',
                          confirmedPatterns[`component_${i}`]
                            ? 'text-green-600 hover:bg-green-100'
                            : 'text-red-500 hover:bg-red-100'
                        )}
                      >
                        {confirmedPatterns[`component_${i}`] ? <FiCheckCircle className="w-4 h-4" /> : <FiXCircle className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{comp?.description ?? ''}</p>
                    <div className="flex flex-wrap gap-1">
                      {Array.isArray(comp?.variants) && comp.variants.map((v, j) => (
                        <Badge key={j} variant="outline" className="text-[10px]">{v}</Badge>
                      ))}
                    </div>
                  </div>
                ))
              }
            </div>
          </GlassCard>

          {/* Recurring Elements */}
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <FiRepeat className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Recurring Elements</h3>
            </div>
            <div className="space-y-4">
              {Array.isArray(displayAnalysis?.recurring_elements) &&
                displayAnalysis.recurring_elements.map((elem, i) => (
                  <div key={i} className="p-3 rounded-lg bg-secondary/30 border border-border/30">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{elem?.element ?? ''}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px]">{elem?.frequency ?? ''}</Badge>
                        <button
                          onClick={() => togglePattern(`recurring_${i}`)}
                          className={cn(
                            'p-1 rounded transition-colors',
                            confirmedPatterns[`recurring_${i}`]
                              ? 'text-green-600 hover:bg-green-100'
                              : 'text-red-500 hover:bg-red-100'
                          )}
                        >
                          {confirmedPatterns[`recurring_${i}`] ? <FiCheckCircle className="w-4 h-4" /> : <FiXCircle className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">{elem?.pattern ?? ''}</p>
                  </div>
                ))
              }
            </div>
          </GlassCard>
        </div>

        {/* Summary */}
        {displayAnalysis?.summary && (
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <FiBookOpen className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Analysis Summary</h3>
            </div>
            {renderMarkdown(displayAnalysis.summary)}
          </GlassCard>
        )}

        {/* Action Bar */}
        <GlassCard className="p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="text-sm text-foreground">
                <span className="font-medium">{confirmedCount}</span>
                <span className="text-muted-foreground"> of {totalCount} patterns confirmed</span>
              </div>
              <Progress value={totalCount > 0 ? (confirmedCount / totalCount) * 100 : 0} className="w-32 h-2" />
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setAnalysisResult(null)
                  setConfirmedPatterns({})
                  setStatusMessage('')
                }}
                className="gap-2"
              >
                <FiArrowLeft className="w-4 h-4" />
                Re-upload
              </Button>
              <Button
                onClick={handleGoToGeneration}
                disabled={confirmedCount === 0}
                className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 px-8"
                size="lg"
              >
                Generate Assets
                <FiArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </GlassCard>
      </>
    )
  }

  // ---- Render: Generation Screen ----
  const renderGenerationScreen = () => {
    if (isGenerating) {
      return (
        <div className="space-y-8">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.01em] text-foreground">Generating Assets</h1>
            <p className="text-muted-foreground mt-1 text-sm">Creating your design system deliverables...</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[0, 1, 2, 3].map((idx) => (
              <GlassCard key={idx} className="p-6">
                <Skeleton className="h-6 w-40 mb-4" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-5/6 mb-2" />
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-4 w-2/3" />
              </GlassCard>
            ))}
          </div>
        </div>
      )
    }

    if (!displayGeneration) {
      return (
        <div className="space-y-8">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.01em] text-foreground">Generate Design System</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Transform confirmed patterns into a complete design system.
            </p>
          </div>
          <GlassCard className="p-12 text-center">
            <FiZap className="w-12 h-12 mx-auto text-primary/50 mb-4" />
            <h3 className="font-medium text-foreground mb-2">Ready to Generate</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Your confirmed patterns will be transformed into documentation, component specs, code, and tokens.
            </p>
            <Button onClick={handleGenerate} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 px-8">
              <FiZap className="w-5 h-5" />
              Generate Assets
            </Button>
          </GlassCard>
        </div>
      )
    }

    const doc = displayGeneration?.documentation
    const components = Array.isArray(displayGeneration?.component_library) ? displayGeneration.component_library : []
    const codeSpecs = displayGeneration?.code_specs
    const tokens = displayGeneration?.style_tokens

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.01em] text-foreground">Design System Output</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Your generated design system deliverables are ready.
            </p>
          </div>
          <Button variant="outline" onClick={() => setCurrentScreen('upload')} className="gap-2">
            <FiArrowLeft className="w-4 h-4" />
            Back to Analysis
          </Button>
        </div>

        {displayGeneration?.summary && (
          <GlassCard className="p-6">
            {renderMarkdown(displayGeneration.summary)}
          </GlassCard>
        )}

        <Tabs defaultValue="documentation" className="w-full">
          <TabsList className="w-full flex bg-secondary/50 p-1 rounded-lg">
            <TabsTrigger value="documentation" className="flex-1 gap-2 text-sm">
              <FiBookOpen className="w-4 h-4" />
              Documentation
            </TabsTrigger>
            <TabsTrigger value="components" className="flex-1 gap-2 text-sm">
              <FiBox className="w-4 h-4" />
              Components
            </TabsTrigger>
            <TabsTrigger value="code" className="flex-1 gap-2 text-sm">
              <FiCode className="w-4 h-4" />
              Code Specs
            </TabsTrigger>
            <TabsTrigger value="tokens" className="flex-1 gap-2 text-sm">
              <FiLayers className="w-4 h-4" />
              Tokens
            </TabsTrigger>
          </TabsList>

          {/* Documentation Tab */}
          <TabsContent value="documentation" className="mt-6 space-y-6">
            <GlassCard className="p-8">
              <h2 className="text-xl font-bold text-foreground mb-6">{doc?.title ?? 'Design System Documentation'}</h2>

              {Array.isArray(doc?.principles) && doc.principles.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-foreground mb-3 text-sm uppercase tracking-wider text-muted-foreground">Design Principles</h3>
                  <div className="space-y-2">
                    {doc.principles.map((p, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs font-semibold text-primary">{i + 1}</span>
                        </div>
                        <p className="text-sm leading-relaxed">{p}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Separator className="my-6" />

              {doc?.color_guidelines && (
                <div className="mb-6">{renderMarkdown(doc.color_guidelines)}</div>
              )}
              {doc?.typography_guidelines && (
                <div className="mb-6">{renderMarkdown(doc.typography_guidelines)}</div>
              )}
              {doc?.spacing_guidelines && (
                <div className="mb-6">{renderMarkdown(doc.spacing_guidelines)}</div>
              )}
              {doc?.component_guidelines && (
                <div className="mb-6">{renderMarkdown(doc.component_guidelines)}</div>
              )}

              {doc?.accessibility_notes && (
                <>
                  <Separator className="my-6" />
                  <div>{renderMarkdown(doc.accessibility_notes)}</div>
                </>
              )}
            </GlassCard>
          </TabsContent>

          {/* Components Tab */}
          <TabsContent value="components" className="mt-6 space-y-6">
            {components.length > 0 ? components.map((comp, i) => (
              <GlassCard key={i} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{comp?.name ?? ''}</h3>
                    <Badge variant="secondary" className="text-xs mt-1">{comp?.category ?? ''}</Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">{comp?.description ?? ''}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Variants</span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {Array.isArray(comp?.variants) && comp.variants.map((v, j) => (
                        <Badge key={j} variant="outline" className="text-xs">{v}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">States</span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {Array.isArray(comp?.states) && comp.states.map((s, j) => (
                        <Badge key={j} variant="outline" className="text-xs">{s}</Badge>
                      ))}
                    </div>
                  </div>
                </div>

                {Array.isArray(comp?.properties) && comp.properties.length > 0 && (
                  <div className="mb-4">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-2 block">Properties</span>
                    <div className="overflow-x-auto rounded-lg border border-border/30">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border/50 bg-secondary/20">
                            <th className="text-left py-2 px-3 text-xs text-muted-foreground font-medium">Name</th>
                            <th className="text-left py-2 px-3 text-xs text-muted-foreground font-medium">Type</th>
                            <th className="text-left py-2 px-3 text-xs text-muted-foreground font-medium">Default</th>
                            <th className="text-left py-2 px-3 text-xs text-muted-foreground font-medium">Description</th>
                          </tr>
                        </thead>
                        <tbody>
                          {comp.properties.map((prop, j) => (
                            <tr key={j} className="border-b border-border/20 last:border-0">
                              <td className="py-2 px-3 font-mono text-xs font-medium">{prop?.name ?? ''}</td>
                              <td className="py-2 px-3 font-mono text-xs text-muted-foreground">{prop?.type ?? ''}</td>
                              <td className="py-2 px-3 font-mono text-xs">{prop?.default_value ?? ''}</td>
                              <td className="py-2 px-3 text-xs text-muted-foreground">{prop?.description ?? ''}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {comp?.usage_guidelines && (
                  <div className="p-3 rounded-lg bg-secondary/30 border border-border/30">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Usage Guidelines</span>
                    <p className="text-sm text-foreground mt-1 leading-relaxed">{comp.usage_guidelines}</p>
                  </div>
                )}
              </GlassCard>
            )) : (
              <GlassCard className="p-12 text-center">
                <p className="text-sm text-muted-foreground">No component specifications generated.</p>
              </GlassCard>
            )}
          </TabsContent>

          {/* Code Specs Tab */}
          <TabsContent value="code" className="mt-6 space-y-6">
            {codeSpecs?.css_variables && <CodeBlock code={codeSpecs.css_variables} label="CSS Variables" />}
            {codeSpecs?.utility_classes && <CodeBlock code={codeSpecs.utility_classes} label="Utility Classes" />}
            {codeSpecs?.component_css && <CodeBlock code={codeSpecs.component_css} label="Component CSS" />}
            {codeSpecs?.media_queries && <CodeBlock code={codeSpecs.media_queries} label="Media Queries" />}
            {!codeSpecs?.css_variables && !codeSpecs?.utility_classes && !codeSpecs?.component_css && !codeSpecs?.media_queries && (
              <GlassCard className="p-12 text-center">
                <p className="text-sm text-muted-foreground">No code specifications generated.</p>
              </GlassCard>
            )}
          </TabsContent>

          {/* Tokens Tab */}
          <TabsContent value="tokens" className="mt-6 space-y-6">
            {tokens?.colors && <CodeBlock code={tokens.colors} label="Color Tokens (JSON)" />}
            {tokens?.typography && <CodeBlock code={tokens.typography} label="Typography Tokens (JSON)" />}
            {tokens?.spacing && <CodeBlock code={tokens.spacing} label="Spacing Tokens (JSON)" />}
            {tokens?.borders && <CodeBlock code={tokens.borders} label="Border Tokens (JSON)" />}
            {tokens?.shadows && <CodeBlock code={tokens.shadows} label="Shadow Tokens (JSON)" />}
            {tokens?.breakpoints && <CodeBlock code={tokens.breakpoints} label="Breakpoint Tokens (JSON)" />}
            {!tokens?.colors && !tokens?.typography && !tokens?.spacing && !tokens?.borders && !tokens?.shadows && !tokens?.breakpoints && (
              <GlassCard className="p-12 text-center">
                <p className="text-sm text-muted-foreground">No style tokens generated.</p>
              </GlassCard>
            )}
          </TabsContent>
        </Tabs>

        {/* Download Bar */}
        <GlassCard className="p-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">
              {artifactFiles.length > 0
                ? `${artifactFiles.length} file(s) available for download`
                : 'Generated assets ready for use'}
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {artifactFiles.map((file, i) => (
                <a
                  key={i}
                  href={file?.file_url ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-secondary hover:bg-secondary/80 text-foreground transition-colors"
                >
                  <FiDownload className="w-3.5 h-3.5" />
                  {file?.name ?? `File ${i + 1}`}
                </a>
              ))}
              {artifactFiles.length > 1 && (
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                  <FiDownload className="w-4 h-4" />
                  Download All
                </Button>
              )}
            </div>
          </div>
        </GlassCard>

        {statusMessage && (
          <p className="text-sm text-muted-foreground text-center">{statusMessage}</p>
        )}
      </div>
    )
  }

  return (
    <PageErrorBoundary>
      <div
        style={{
          ...THEME_VARS,
          background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)',
        } as React.CSSProperties}
        className="min-h-screen bg-background text-foreground font-sans"
      >
        {/* Sidebar */}
        <AppSidebar
          currentScreen={currentScreen}
          onNavigate={setCurrentScreen}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(prev => !prev)}
        />

        {/* Main Content */}
        <div className={cn(
          'transition-all duration-300 min-h-screen',
          sidebarCollapsed ? 'ml-16' : 'ml-60'
        )}>
          {/* Top Bar */}
          <div className="sticky top-0 z-20 px-8 py-4 flex items-center justify-between border-b border-border/30 bg-white/40 backdrop-blur-[16px]">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
                onClick={() => setSidebarCollapsed(prev => !prev)}
              >
                <FiMenu className="w-5 h-5" />
              </button>
              <div className="text-sm font-medium text-muted-foreground">
                {currentScreen === 'dashboard' && 'Dashboard'}
                {currentScreen === 'upload' && 'Analysis'}
                {currentScreen === 'generation' && 'Generation'}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-sm text-muted-foreground cursor-pointer select-none">
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={sampleMode}
                onCheckedChange={setSampleMode}
              />
            </div>
          </div>

          {/* Page Content */}
          <div className="px-8 py-8 max-w-6xl">
            {/* Dashboard */}
            {currentScreen === 'dashboard' && (
              <DashboardScreen
                projects={projects}
                onNewAnalysis={handleNewAnalysis}
                onLoadProject={handleLoadProject}
                sampleMode={sampleMode}
              />
            )}

            {/* Upload & Analysis */}
            {currentScreen === 'upload' && (
              <div className="space-y-8">
                <div>
                  <h1 className="text-2xl font-bold tracking-[-0.01em] text-foreground">
                    {displayAnalysis ? 'Pattern Analysis Results' : 'Upload Design Files'}
                  </h1>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    {displayAnalysis
                      ? 'Review the extracted design patterns. Confirm or remove patterns before generating assets.'
                      : 'Upload screenshots, mockups, or PDFs to analyze design patterns.'}
                  </p>
                </div>

                {!displayAnalysis && !isAnalyzing && renderUploadPhase()}

                {isAnalyzing && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[0, 1, 2, 3, 4, 5].map((idx) => (
                      <GlassCard key={idx} className="p-6">
                        <Skeleton className="h-6 w-32 mb-4" />
                        <Skeleton className="h-4 w-full mb-2" />
                        <Skeleton className="h-4 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                      </GlassCard>
                    ))}
                  </div>
                )}

                {displayAnalysis && !isAnalyzing && renderAnalysisResults()}
              </div>
            )}

            {/* Generation */}
            {currentScreen === 'generation' && renderGenerationScreen()}

            {/* Agent Status */}
            <AgentStatusPanel activeAgentId={activeAgentId} />
          </div>
        </div>
      </div>
    </PageErrorBoundary>
  )
}

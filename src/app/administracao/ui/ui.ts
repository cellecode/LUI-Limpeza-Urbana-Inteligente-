import { Directive, ElementRef, computed, inject, input } from '@angular/core';
import { twMerge } from 'tailwind-merge';

/*
 * Equivalentes Angular dos componentes shadcn/ui do original (Button, Badge, Input, Textarea,
 * Label). As classes são as mesmas do React, para o resultado visual ser idêntico.
 */

const BOTAO_BASE =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive";

const BOTAO_VARIANTES = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/90',
  destructive:
    'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60',
  outline:
    'border bg-background text-foreground hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  ghost: 'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
  link: 'text-primary underline-offset-4 hover:underline',
} as const;

const BOTAO_TAMANHOS = {
  default: 'h-9 px-4 py-2 has-[>svg]:px-3',
  sm: 'h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
  lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
  icon: 'size-9 rounded-md',
} as const;

/**
 * Guarda as classes escritas no template (equivalente ao `className` do React) para que o
 * `twMerge` resolva conflitos como no original (ex.: `hidden` vence `inline-flex`).
 */
abstract class ComClassesExtras {
  protected readonly extras: string =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.getAttribute('class') ?? '';
}

@Directive({
  selector: 'button[luiButton], a[luiButton]',
  host: { 'data-slot': 'button', '[class]': 'classes()' },
})
export class LuiButton extends ComClassesExtras {
  readonly variant = input<keyof typeof BOTAO_VARIANTES>('default');
  readonly size = input<keyof typeof BOTAO_TAMANHOS>('default');
  protected readonly classes = computed(() =>
    twMerge(BOTAO_BASE, BOTAO_VARIANTES[this.variant()], BOTAO_TAMANHOS[this.size()], this.extras),
  );
}

const BADGE_BASE =
  'inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden';

const BADGE_VARIANTES = {
  default: 'border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90',
  secondary: 'border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90',
  destructive:
    'border-transparent bg-destructive text-white [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60',
  outline: 'text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
} as const;

@Directive({
  selector: 'span[luiBadge]',
  host: { 'data-slot': 'badge', '[class]': 'classes()' },
})
export class LuiBadge extends ComClassesExtras {
  readonly variant = input<keyof typeof BADGE_VARIANTES>('default');
  protected readonly classes = computed(() =>
    twMerge(BADGE_BASE, BADGE_VARIANTES[this.variant()], this.extras),
  );
}

const INPUT_CLASSES =
  'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border px-3 py-1 text-base bg-input-background transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive';

@Directive({
  selector: 'input[luiInput]',
  host: { 'data-slot': 'input', '[class]': 'classes' },
})
export class LuiInput extends ComClassesExtras {
  protected readonly classes = twMerge(INPUT_CLASSES, this.extras);
}

const TEXTAREA_CLASSES =
  'resize-none border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-input-background px-3 py-2 text-base transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';

@Directive({
  selector: 'textarea[luiTextarea]',
  host: { 'data-slot': 'textarea', '[class]': 'classes' },
})
export class LuiTextarea extends ComClassesExtras {
  protected readonly classes = twMerge(TEXTAREA_CLASSES, this.extras);
}

const LABEL_CLASSES =
  'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50';

@Directive({
  selector: 'label[luiLabel]',
  host: { 'data-slot': 'label', '[class]': 'classes' },
})
export class LuiLabel extends ComClassesExtras {
  protected readonly classes = twMerge(LABEL_CLASSES, this.extras);
}

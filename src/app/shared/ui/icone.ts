import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Bell,
  BellOff,
  Calendar,
  CalendarDays,
  Camera,
  Check,
  CheckCheck,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Compass,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Flag,
  Gauge,
  GripVertical,
  Home,
  Image,
  Inbox,
  Info,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Route,
  Save,
  Search,
  SearchX,
  Send,
  Settings,
  Share2,
  Shield,
  Star,
  Trash2,
  TrendingUp,
  Truck,
  User,
  Users,
  X,
} from 'lucide';

type NoIcone = [string, Record<string, string | number | undefined>][];

const ICONES: Record<string, NoIcone> = {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Bell,
  BellOff,
  Calendar,
  CalendarDays,
  Camera,
  Check,
  CheckCheck,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Compass,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Flag,
  Gauge,
  GripVertical,
  Home,
  Image,
  Inbox,
  Info,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Route,
  Save,
  Search,
  SearchX,
  Send,
  Settings,
  Share2,
  Shield,
  Star,
  Trash2,
  TrendingUp,
  Truck,
  User,
  Users,
  X,
} as unknown as Record<string, NoIcone>;

export type NomeIcone =
  | 'Activity'
  | 'AlertCircle'
  | 'AlertTriangle'
  | 'ArrowLeft'
  | 'Bell'
  | 'BellOff'
  | 'Calendar'
  | 'CalendarDays'
  | 'Camera'
  | 'Check'
  | 'CheckCheck'
  | 'CheckCircle'
  | 'ChevronDown'
  | 'ChevronLeft'
  | 'ChevronRight'
  | 'ClipboardCheck'
  | 'ClipboardList'
  | 'Clock'
  | 'Compass'
  | 'Copy'
  | 'Download'
  | 'Eye'
  | 'EyeOff'
  | 'FileText'
  | 'Filter'
  | 'Flag'
  | 'Gauge'
  | 'GripVertical'
  | 'Home'
  | 'Image'
  | 'Inbox'
  | 'Info'
  | 'LayoutDashboard'
  | 'Lock'
  | 'LogOut'
  | 'MapPin'
  | 'Menu'
  | 'MessageCircle'
  | 'Minus'
  | 'Pencil'
  | 'Plus'
  | 'Printer'
  | 'RefreshCw'
  | 'Route'
  | 'Save'
  | 'Search'
  | 'SearchX'
  | 'Send'
  | 'Settings'
  | 'Share2'
  | 'Shield'
  | 'Star'
  | 'Trash2'
  | 'TrendingUp'
  | 'Truck'
  | 'User'
  | 'Users'
  | 'X';

/** Ícone Lucide em SVG inline (herda a cor do texto via currentColor). */
@Component({
  selector: 'lui-icone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0', 'aria-hidden': 'true' },
  template: `<svg
    xmlns="http://www.w3.org/2000/svg"
    [attr.width]="tamanho()"
    [attr.height]="tamanho()"
    viewBox="0 0 24 24"
    [attr.fill]="preenchido() ? 'currentColor' : 'none'"
    stroke="currentColor"
    [attr.stroke-width]="espessura()"
    stroke-linecap="round"
    stroke-linejoin="round"
    [innerHTML]="conteudo()"
  ></svg>`,
})
export class Icone {
  private readonly sanitizer = inject(DomSanitizer);
  readonly nome = input.required<NomeIcone | string>();
  readonly tamanho = input(20);
  readonly espessura = input(2);
  readonly preenchido = input(false);

  protected readonly conteudo = computed<SafeHtml>(() => {
    const no = ICONES[this.nome()] ?? [];
    const html = no
      .map(([tag, attrs]) => {
        const a = Object.entries(attrs)
          .filter(([, v]) => v !== undefined)
          .map(([k, v]) => `${k}="${String(v)}"`)
          .join(' ');
        return `<${tag} ${a}/>`;
      })
      .join('');
    // Conteúdo vem apenas do pacote lucide (constante), nunca de entrada do usuário.
    return this.sanitizer.bypassSecurityTrustHtml(html);
  });
}

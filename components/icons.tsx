import React from 'react';
import * as Icons from 'lucide-react-native';
import { LucideProps } from 'lucide-react-native';

interface IconProps extends LucideProps {
  size?: number | string;
  color?: string;
  style?: any;
}

export const DashboardIcon = ({ size = 24, color = '#1EB53A', ...props }: IconProps) => (
  <Icons.LayoutDashboard {...props} size={size as any} color={color} />
);

export const MarketplaceIcon = ({ size = 24, color = '#1EB53A', ...props }: IconProps) => (
  <Icons.ShoppingBag {...props} size={size as any} color={color} />
);

export const ChatIcon = ({ size = 24, color = '#1EB53A', ...props }: IconProps) => (
  <Icons.MessageCircle {...props} size={size as any} color={color} />
);

export const ProfileIcon = ({ size = 24, color = '#1EB53A', ...props }: IconProps) => (
  <Icons.User {...props} size={size as any} color={color} />
);

export const CropIcon = ({ size = 24, color = '#1EB53A', ...props }: IconProps) => (
  <Icons.Sprout {...props} size={size as any} color={color} />
);

export const DiseaseIcon = ({ size = 24, color = '#1EB53A', ...props }: IconProps) => (
  <Icons.ShieldAlert {...props} size={size as any} color={color} />
);

export const WeatherIcon = ({ size = 24, color = '#1EB53A', ...props }: IconProps) => (
  <Icons.CloudSun {...props} size={size as any} color={color} />
);

export const CommunityIcon = ({ size = 24, color = '#1EB53A', ...props }: IconProps) => (
  <Icons.Users {...props} size={size as any} color={color} />
);

export const InvestmentIcon = ({ size = 24, color = '#1EB53A', ...props }: IconProps) => (
  <Icons.TrendingUp {...props} size={size as any} color={color} />
);

export const LockIcon = ({ size = 24, color = '#1EB53A', ...props }: IconProps) => (
  <Icons.Lock {...props} size={size as any} color={color} />
);

export {
  LayoutDashboard,
  ShoppingBag,
  MessageCircle,
  User,
  Sprout,
  ShieldAlert,
  CloudSun,
  Users,
  Camera,
  Image as ImageIcon,
  Send,
  Heart,
  MessageSquare,
  Share2,
  ChevronRight,
  Plus,
  Search,
  MapPin,
  Thermometer,
  Droplets,
  Info,
  Wind,
  Navigation,
  CheckCircle2,
  AlertCircle,
  Mail,
  Lock,
  ShieldCheck,
  Phone,
  ChevronLeft,
  Settings,
  CreditCard,
  Bell,
  LogOut,
  Edit2,
  TrendingUp,
  Package,
  FileText,
  Clock,
  Tag,
  HelpCircle,
  Filter,
  Calendar,
  Star,
  Mic,
  Activity,
  Trash2,
  Check,
  Map,
  TrendingDown,
  DollarSign,
  Bug,
  Skull,
  AlertTriangle,
  Truck,
  UserCog,
  Briefcase,
  Landmark,
  PieChart,
  FileCheck,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Image,
  Upload
} from 'lucide-react-native';


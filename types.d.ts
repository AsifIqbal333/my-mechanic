import { Make, Message, Transport } from "@/prisma/client";
import { LucideIcon } from "lucide-react";

type UserRole = "admin" | "mechanic" | "estimator" | "user" | "garage";

interface SidebarProps {
  estimateRequests: number;
  uploadEstimate: number;
  contactMessage: number;
  unreadChat: number;
  appointmentRequests: number;
  canHaveEstimator: boolean;
  isMobileMechanic: boolean;
}
interface ServiceProps {
  id?: string | number;
  title?: string;
  image?: string;
  description?: string;
}
interface Option {
  key: string;
  value: string;
  options?: {
    question: string;
    answer?: string;
  };
  explanation?: string;
  expand?: boolean;
}

interface AuthData {
  role: string;
  name: string;
  username: string;
  email: string;
  phone: string | null;
  password: string;
  referral: string | null | undefined;
}

interface ActionResponse {
  success: boolean;
  message?: string;
  link?: string | undefined | null;
  id?: string | undefined | null;
  serviceInfoId?: string | undefined | null;
  response?: any;
  slots?: any;
}

interface serviceType {
  label: string;
  value: string;
  name: string;
}

interface APIResponse {
  success: boolean;
  message?: string;
  data?: any;
}

interface QueryData {
  queryId?: string;
  email: string;
  phone: string;
  address: string | null | undefined;
  zipCode: string | null | undefined;
  state: string;
}

interface VehicleData {
  vehicleId?: string;
  queryId?: string;
  vin?: string;
  tag?: string;
  state?: string;
  make?: string;
  model?: string;
  year?: string;
  engineSize?: string;
  engineType?: string;
  trim?: string;
  transmissionType?: string;
  numberOfSpeeds?: string;
  drivenWheels?: string;
  vehicleStyle?: string;
  body?: string;
  drivetrain?: string;
}

interface SupplementaryService {
  answer: string;
  question: string;
  service: string;
}

interface UploadEstimateData {
  queryId: string;
  vehicleId: string;
  estimateId?: string;
  vehicleInfoCorrect: string;
  estimate: string;
  comment: string;
}

interface QuestionOption {
  id: string;
  label: string;
  value: string;
  explanation?: string;
  allowFile?: boolean;
}

interface QuestionFile {
  type: string;
  file: string;
}
interface ServiceDefaultValue {
  answer: string | string[] | any;
  files: QuestionFile[];
  comment: string;
}

interface QuestionData {
  serviceId: string;
  questionId: string;
  heading: string;
  description: string;
  text: string;
  answerType: string;
  order: number;
  examples: QuestionFile[] | [];
  required: boolean;
  active: boolean;
  options: QuestionOption[] | [];
  type: string;
  dependent: string;
  dependentValues: string[];
  dependentType: string;
  label: string;
  placeholder: string;
  allowFile: boolean;
}

interface AnswerQueryData {
  mechanicId: string;
  estimateRequestId: string;
  heading: string;
  text: string;
  answerType: string;
  options: QuestionOption[];
  examples: QuestionFile[] | [];
  label: string;
  placeholder: string;
  allowFile: boolean;
  query: string;
}

interface EstimateRequest {
  queryId: string;
  vehicleId: string;
  requestIds: string[];
  mechanicsIds: string[];
  serviceId: string;
  address: string;
  streat: string;
  unit: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  mileage: string;
  answers: {
    [key: string]: ServiceDefaultValue;
  };
  mechanicsIds: string[];
  makes: Make[];
}

interface SidebarItems {
  links: Array<{
    label: string;
    href: string;
    icon?: LucideIcon | string;
  }>;
  extras?: Array<{
    label: string;
    href: string;
    icon?: LucideIcon | string;
  }>;
}

interface Estimator {
  id: string;
  mechanicId: string;
  name: string;
  email: string;
  phone: string | null;
  password?: string;
}
interface UserChatProps {
  userId: string;
  senderId: string;
  receiverId: string;
  name: string;
  messages: Message[] | [];
  sender: string;
  isAdmin?: boolean;
}

interface ChatProps {
  userId: string;
  estimateRequestId: string;
  uploadEstimateId: string;
  senderId: string;
  receiverId: string;
  name: string;
  messages: Message[] | [];
  isAdmin?: boolean;
  sender: string;
}

interface MessageData {
  estimateRequestId: string;
  uploadEstimateId: string;
  senderId: string;
  receiverId: string;
  name: string;
  message: string | null;
  file: string | null;
  fileName: string | null;
  fileSize: string | null;
  mimeType: string | null;
}

interface Sender {
  id: string;
  name: string;
  email: string;
  unread: number;
}

type ServiceWithRelation = Prisma.UserGetPayload<{
  include: {
    mechanic: true;
    query: true;
    vehicle: true;
    swareSwap: true;
    batteryInstall: true;
    acRecharge: true;
    acRepair: true;
    airSuspension: true;
    alternator: true;
    axleShaft: true;
    brake: true;
    battery: true;
    shock: true;
    radiotor: true;
    fuelPump: true;
    oxygen: true;
    powerSteering: true;
    serpentineBelt: true;
    sparkPlug: true;
    thermostat: true;
    timingBelt: true;
    valveCover: true;
    waterPump: true;
    wheelBearing: true;
    mileService: true;
    customService: true;
  };
}>;
type EstimateWithRelation = Prisma.UserGetPayload<{
  include: {
    query: true;
    vehicle: true;
    mechanic: true;
    estimates: {
      include: {
        sections: {
          include: {
            parts: true;
          };
        };
      };
    };
  };
}>;
type UploadEstimateWithRelation = Prisma.UploadEstimateGetPayload<{
  include: {
    query: true;
    vehicle: true;
    mechanic: true;
    estimates: true;
  };
}>;
type ServiceAreaWithCount = Prisma.ServiceAreaGetPayload<{
  include: {
    _count: {
      mechanicServiceAreas: true;
    };
  };
}>;
type MechanicMakesWithBrands = Prisma.MechanicMakeGetPayload<{
  include: {
    make: true;
  };
}>;
type EstimateRequestWithRelation = Prisma.EstimateRequestGetPayload<{
  include: {
    query: true;
    vehicle: true;
    mechanic: true;
    service: true;
    queries: true;
    estimates: true;
    estimateRequestAnswers: {
      include: {
        question: true;
        queries: true;
      };
    };
    mechanicEstimates: {
      include: {
        mechanic: true;
        estimateRequest: true;
      };
    };
  };
}>;

type EstimateAnswerWithQuestion = Prisma.EstimateRequestAnswerGetPayload<{
  include: {
    question: true;
    queries: true;
  };
}>;

type UploadEstimateWithRelation = Prisma.UploadEstimateGetPayload<{
  include: {
    query: true;
    vehicle: true;
    mechanic: true;
  };
}>;

interface Years {
  years: string;
  models: string[];
}

interface ModifiedTransport {
  // years: Years[];
  years: string[];
  models: string[];
  drives: string[];
  cylinders: string[];
  transmissions: string[];
}

interface UserVehicle {
  make: string;
  model: string;
  year: string;
  transmission: string;
  cylinders: string;
  drive: string;
}
interface UserVehicles extends UserVehicle {
  id: string;
}

interface ContactMessageFormData {
  name: string;
  phone: string;
  email: string;
  // subject: string;
  message: string;
  files: QuestionFile[];
}

interface RequestEstimateQuery {
  mechanicId: string;
  estimateRequestId: string;
  estimateRequestAnswerId: string;
  answerType: string;
  query: string;
}

type ServiceWithQuestion = Prisma.ServiceGetPayload<{
  include: {
    _count: {
      questions: true;
    };
    questions: {
      include: {
        options: true;
      };
    };
  };
}>;
type QuestionWithOption = Prisma.QuestionGetPayload<{
  include: {
    options: true;
  };
}>;
type EstimateRequestWithQuery = Prisma.EstimateRequestGetPayload<{
  include: {
    query: true;
    vehicle: true;
  };
}>;
type EstimateWithMechanic = Prisma.EstimateGetPayload<{
  include: {
    mechanic: true;
  };
}>;
type EstimateWithRequest = Prisma.EstimateGetPayload<{
  include: {
    mechanic: true;
    checkout: true;
    estimateRequest: {
      query: true;
    };
    sections: {
      include: {
        parts: true;
      };
    };
  };
}>;
type EstimateWithEstimateRequest = Prisma.EstimateGetPayload<{
  include: {
    estimateRequest: {
      query: true;
    };
  };
}>;
type EstimateWithSection = Prisma.EstimateGetPayload<{
  include: {
    mechanic: true;
    sections: {
      include: {
        parts: true;
      };
    };
    user: true;
    timeSlots: true;
  };
}>;
type TransactionWithRefferal = Prisma.TransactionGetPayload<{
  include: {
    referral: true;
  };
}>;
type EstimateWithUser = Prisma.EstimateGetPayload<{
  include: {
    user: true;
  };
}>;
type MechanicMakeRelation = Prisma.MechanicMakeGetPayload<{
  include: {
    make: true;
    categories: true;
  };
}>;
type MechanicServiceRelation = Prisma.MechanicServiceGetPayload<{
  include: {
    service: true;
  };
}>;
type UserMechanic = Prisma.UserGetPayload<{
  include: {
    mechanic: true;
  };
}>;
type TimeSlotWithEstimate = Prisma.TimeSlotGetPayload<{
  include: {
    estimate: true;
  };
}>;

interface CustomUserEstimate {
  id: string;
  email: string | null | undefined;
  phone: string | null | undefined;
  price: Decimal;
  status: string;
  createdAt: Date;
}

interface Section {
  id: string;
  title: string;
  price: number;
  importance: string;
  status: string;
}

interface EstimatePartItem {
  id: string;
  name: string;
  quantity: number | string;
  price: number;
  link: string;
  showLink: boolean;
  status: string;
  required: boolean;
  isResponded: boolean;
  isSubLabor: boolean;
  workingHours: number;
  parentPartId: string | null;
}
interface EstimateSection {
  id: string;
  title: string;
  price: number;
  priority: string;
  status: string;
  type: string;
  workingHours: number;
  hourlyRate: number;
  isResponded: boolean;
  method: string;
  parts: EstimatePartItem[];
}

interface KeyValue {
  key: string;
  value: string;
}

interface TransportData {
  make: string;
  year: string | number;
  model: string;
  engine: string;
  drivetrain: string;
  transmission: string;
  generation: string;
  start_year: string | number;
  end_year: string | number;
  generation_code: string;
  category: string;
}

interface TransportDBData {
  make: string;
  year: string;
  model: string;
  cylinders: string;
  drive: string;
  transmission: string;
  generation: string;
  startYear: string;
  endYear: string;
  generationCode: string;
  category: string;
}

interface WorkingHours {
  id: number;
  name: string;
  enabled: boolean;
  startTime: string;
  endTime: string;
}

interface FormattedSchedule {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotOrder: number;
}

interface TimeSlotAvailability {
  start: Date;
  end: Date;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  isPending?: boolean;
}

interface SlotTime {
  startTime: Date;
  endTime: Date;
}

interface SelectedSlots {
  priority1: SlotTime[];
  priority2: SlotTime[];
}

interface TimeSlotData {
  mechanicId: string;
  estimateId?: string | null;
  type: string;
  priority?: number | null;
  startTime: Date;
  endTime: Date;
  status?: string | null;
  reason?: string | null;
}

interface CalendarEvent {
  id: string;
  title: string;
  color: string;
  start: Date;
  end: Date;
}

export const calendarModes = ["day", "week", "month"] as const;
type Mode = (typeof calendarModes)[number];

interface JoiningLinks {
  mechanicLocalWA: string;
  mechanicLocalTelegram: string;
  mechanicLocalInsta: string;
  mechanicLocalFB: string;
  mechanicNationalWA: string;
  mechanicNationalTelegram: string;
  mechanicNationalInsta: string;
  mechanicNationalFB: string;
  carOwnerLocalWA: string;
  carOwnerLocalTelegram: string;
  carOwnerLocalInsta: string;
  carOwnerLocalFB: string;
  carOwnerNationalWA: string;
  carOwnerNationalTelegram: string;
  carOwnerNationalInsta: string;
  carOwnerNationalFB: string;
}

interface FormattedRentalCarRequest {
  id: string;
  userId: string;
  rentalCarId: string;
  insuranceImage: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  userName: string;
  userEmail: string;
  rentalCarTitle: string;
  rentalCarImage: string;
}

interface ShareSizeData {
  make: string;
  year: string;
  model: string;
  door?: string;
  dSeriesSize: string;
  size: string;
  sizePrice: string;
  cSeriesPrice: string;
  dSeriesPrice: string;
}

interface ShadeSizeItem {
  size: string;
  sizePrice: string;
}

interface ShadeSizePrice {
  normalSizes: ShadeSizeItem[];
  dSeriesSizes: ShadeSizeItem[];
  cSeriesSizes: ShadeSizeItem[];
}

interface KeyValueLabel {
  key: string;
  value: string;
  label: string;
}

// garages types start
interface GarageData {
  name: string;
  subdomain: string;
  email: string;
  phone: string;
  bio: string;
  description: string;
  zipCode?: string;
  address: string;
  latitude?: string;
  longitude?: string;
  logo: string;
}
type GarageMakeRelation = Prisma.GarageMakeGetPayload<{
  include: {
    make: true;
  };
}>;
type GarageWithRelation = Prisma.GarageGetPayload<{
  include: {
    makes: {
      include: {
        make: true;
      };
    };
    services: {
      include: {
        service: true;
      };
    };
  };
}>;

type GarageMakeRelation = Prisma.GarageMakeGetPayload<{
  include: {
    make: true;
  };
}>;
type GarageServiceRelation = Prisma.GarageServiceGetPayload<{
  include: {
    service: true;
  };
}>;

interface GarageWorkingSchedule {
  id: string;
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}
interface BookingAttachment {
  type: string;
  path: string;
}

interface BookingFormData {
  name: string;
  phoneNumber: string;
  vehicleBrand: string;
  vehicleYear: string;
  vehicleModel: string;
  services: string[];
  issueDescription: string | undefined;
  attachments: BookingAttachment[] | [];
}

// garages types end

interface A1ShadeContent {
  shadeFound: string;
  cSizeDescription: string;
  dSizeDescription: string;
  sizeDescription: string;
  shippingText: string;
  verifyVehicle: string;
}

"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { maskEmail, maskText } from "@/lib/utils";
import {
  BookUser,
  Building2,
  Car,
  Mail,
  Map,
  MapPin,
  MapPinned,
  Merge,
  Navigation2,
  Phone,
  Satellite,
} from "lucide-react";
import { Button } from "../ui/button";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { ActionResponse } from "@/types";
import { payForEstimate } from "@/lib/actions/mechanic";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface PageProps {
  email: string | null | undefined;
  phone: string | null | undefined;
  zipCode?: string | null | undefined;
  address?: {
    address: string | null | undefined;
    zipCode: string | null | undefined;
    street: string | null | undefined;
    city: string | null | undefined;
    state: string | null | undefined;
    country: string | null | undefined;
    unit: string | null | undefined;
  };
  isCorrect?: boolean;
  isMask?: boolean;
  pay?: {
    show: boolean;
    price: number;
    disabled: boolean;
    mechanicId: string;
    mechanicEstimateId: string;
    estimateId: string;
  };
}
export default function ContactInfo(props: PageProps) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const router = useRouter();

  const hanldeEstimatePay = async () => {
    if (!props.pay) return;

    // conform from mechanic about payment
    if (
      !confirm(
        `Are you sure you want to pay $${props.pay.price} for this estimate?`
      )
    ) {
      return;
    }

    setLoading(true);

    const response: ActionResponse = await payForEstimate(
      props.pay.mechanicId,
      props.pay.mechanicEstimateId,
      props.pay.estimateId,
      props.pay.price
    );

    setLoading(false);

    if (response.success) {
      toast.success(response.message);
    } else {
      toast.error(response.message);
    }

    router.refresh();
    // window.location.reload();
  };

  const goToGoogleMap = () => {
    const fullAddress = `${props.address?.street} ${
      props.address?.unit ?? ""
    }, ${props.address?.city}, ${props.address?.state} ${
      props.address?.zipCode
    }, ${props.address?.country}`;

    const encodedAddress = encodeURIComponent(fullAddress);

    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

    window.open(googleMapsUrl, "_blank");
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="">Contact Information</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-xs md:text-sm">
          <div className="flex flex-col items-center md:flex-row gap-2">
            {props.email && (
              <a
                href={
                  props.isMask ? "javascript:void(0)" : `mailto:${props.email}`
                }
                className="flex items-center gap-2 w-full md:w-half cursor-pointer"
              >
                <Mail width={16} />
                <span>
                  {props.isMask ? maskEmail(props.email) : props.email}
                </span>
              </a>
            )}
            {props.phone && (
              <a
                href={
                  props.isMask ? "javascript:void(0)" : `tel:${props.phone}`
                }
                className="flex items-center gap-2 w-full md:w-half"
              >
                <Phone width={16} />
                <span>
                  {props.isMask ? maskText(props.phone) : props.phone}
                </span>
              </a>
            )}
          </div>

          {props.zipCode && (
            <div className="flex flex-col items-center md:flex-row gap-4">
              <div className="flex items-center gap-2 w-full md:w-half">
                <MapPin width={16} />
                <span>{props.zipCode}</span>
              </div>
            </div>
          )}
          {props.address && (
            <>
              <div className="flex flex-col items-center md:flex-row gap-4">
                {props.address.address && (
                  <div
                    className="flex items-center gap-2 w-full cursor-pointer"
                    onClick={goToGoogleMap}
                  >
                    <BookUser width={16} />
                    <span>
                      {/* {props.isMask
                        ? maskText(props.address.address)
                        : props.address.address} */}
                      {/* {props.address.address} */}
                      {props.address.street} {props.address.unit},{" "}
                      {props.address.zipCode}, {props.address.state}
                    </span>
                  </div>
                )}
              </div>
              {/* <div className="flex flex-col items-center md:flex-row gap-4">
                {props.address.zipCode && (
                  <div className="flex items-center gap-2 w-full md:w-half">
                    <MapPin width={16} />
                    <span>{props.address.zipCode}</span>
                  </div>
                )}
                {props.address.street && (
                  <div className="flex items-center gap-2 w-full md:w-half">
                    <Map width={16} />
                    <span>
                      {props.address.street}
                    </span>
                  </div>
                )}
                {props.address.unit && (
                  <div className="flex items-center gap-2 w-full md:w-half">
                    <Merge width={16} />
                    <span>
                      {props.address.unit}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex flex-col items-center md:flex-row gap-4">
                {props.address.city && (
                  <div className="flex items-center gap-2 w-full md:w-half">
                    <Navigation2 width={16} />
                    <span>
                      {props.address.city}
                    </span>
                  </div>
                )}
                {props.address.state && (
                  <div className="flex items-center gap-2 w-full md:w-half">
                    <Satellite width={16} />
                    <span>
                      {props.address.state}
                    </span>
                  </div>
                )}
                {props.address.country && (
                  <div className="flex items-center gap-2 w-full md:w-half">
                    <MapPinned width={16} />
                    <span>
                      {props.address.country}
                    </span>
                  </div>
                )}
              </div> */}
            </>
          )}

          {props.isCorrect && (
            <div className="flex flex-col items-center md:flex-row gap-4">
              <div className="flex items-center gap-2 w-full md:w-half">
                <Car width={18} className="text-theme-blue" />
                <span className="text-theme-blue">
                  Vehicle informations are correct on estimate
                </span>
              </div>
            </div>
          )}

          {props.pay && props.pay.show && (
            <div className="text-center !mt-12">
              <Button
                variant="theme-blue"
                className="px-16"
                onClick={hanldeEstimatePay}
                disabled={props.pay.disabled}
              >
                Pay ${props.pay.price} to view details
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

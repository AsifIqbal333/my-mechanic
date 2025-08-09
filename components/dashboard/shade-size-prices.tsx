"use client";

import { KeyValueLabel, ShadeSizePrice } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FormEvent, useState } from "react";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { updateShadeSizePrices, upsertSetting } from "@/lib/actions/admin";
import { toast } from "sonner";

interface PageProps {
  data: ShadeSizePrice;
  content: KeyValueLabel[];
}

export default function ShadeSizePrices(props: PageProps) {
  const [prices, setPrices] = useState<ShadeSizePrice>(props.data);
  const [content, setContent] = useState<KeyValueLabel[]>(props.content);
  // console.log(content);

  const [loading, setLoading] = useRecoilState(loadingState);

  const handlePriceSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);

    const response = await updateShadeSizePrices(prices);

    if (response.success) {
      toast.success("Shade size price updated successfully!");
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  };

  const handleContentSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);

    for (const item of content) {
      await upsertSetting(item.key, item.value);
    }

    toast.success("Content updated successfully!");

    setLoading(false);
  };

  return (
    <>
      {/* prices form */}
      <Card className="w-lg">
        <CardContent className="pt-5">
          {/* prices form */}
          <form onSubmit={handlePriceSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <h2 className="text-xl text-theme-blue mb-5">Normal Sizes</h2>
                <div className="grid w-full items-center gap-4">
                  {prices.normalSizes.map((item) => {
                    return (
                      <div
                        key={item.size}
                        className="flex flex-col space-y-1.5"
                      >
                        <Label htmlFor={item.size}>{item.size}</Label>
                        <div className="flex items-center gap-1 border rounded px-3">
                          <span className="text-theme-gray">$</span>
                          <Input
                            id={item.size}
                            type="number"
                            placeholder="Price"
                            value={item.sizePrice}
                            onChange={(e) => {
                              setPrices({
                                ...prices,
                                normalSizes: prices.normalSizes.map(
                                  (shadeItem) => {
                                    if (shadeItem.size === item.size) {
                                      return {
                                        ...shadeItem,
                                        sizePrice: e.target.value,
                                      };
                                    }

                                    return shadeItem;
                                  }
                                ),
                              });
                            }}
                            className="border-0"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-xl text-theme-blue mb-5">D-Series Sizes</h2>
                <div className="grid w-full items-center gap-4">
                  {prices.dSeriesSizes.map((item) => {
                    return (
                      <div
                        key={item.size}
                        className="flex flex-col space-y-1.5"
                      >
                        <Label htmlFor={item.size}>{item.size}</Label>
                        <div className="flex items-center gap-1 border rounded px-3">
                          <span className="text-theme-gray">$</span>
                          <Input
                            id={item.size}
                            type="number"
                            placeholder="Price"
                            value={item.sizePrice}
                            onChange={(e) => {
                              setPrices({
                                ...prices,
                                dSeriesSizes: prices.dSeriesSizes.map(
                                  (shadeItem) => {
                                    if (shadeItem.size === item.size) {
                                      return {
                                        ...shadeItem,
                                        sizePrice: e.target.value,
                                      };
                                    }

                                    return shadeItem;
                                  }
                                ),
                              });
                            }}
                            className="border-0"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-xl text-theme-blue mb-5">C-Series Sizes</h2>
                <div className="grid w-full items-center gap-4">
                  {prices.cSeriesSizes.map((item) => {
                    return (
                      <div
                        key={item.size}
                        className="flex flex-col space-y-1.5"
                      >
                        <Label htmlFor={item.size}>{item.size}</Label>
                        <div className="flex items-center gap-1 border rounded px-3">
                          <span className="text-theme-gray">$</span>
                          <Input
                            id={item.size}
                            type="number"
                            placeholder="Price"
                            value={item.sizePrice}
                            onChange={(e) => {
                              setPrices({
                                ...prices,
                                cSeriesSizes: prices.cSeriesSizes.map(
                                  (shadeItem) => {
                                    if (shadeItem.size === item.size) {
                                      return {
                                        ...shadeItem,
                                        sizePrice: e.target.value,
                                      };
                                    }

                                    return shadeItem;
                                  }
                                ),
                              });
                            }}
                            className="border-0"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center">
              <Button type="submit" variant={"theme-blue"} className="px-16">
                Save Prices
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* content form */}
      {/* w-[350px] */}
      <Card className="w-full mt-5">
        <CardContent className="pt-5">
          {/* content form */}
          <form onSubmit={handleContentSubmit}>
            <div>
              <h2 className="text-xl text-theme-blue mb-5">Content</h2>
              <div className="grid w-full items-center gap-4">
                {content.map((item) => {
                  return (
                    <div key={item.key} className="flex flex-col space-y-1.5">
                      <Label htmlFor={item.key}>{item.label}</Label>
                      <Input
                        id={item.key}
                        value={item.value}
                        onChange={(e) => {
                          const updatedContent = content.map((contentItem) => {
                            if (contentItem.key === item.key) {
                              return {
                                ...contentItem,
                                value: e.target.value,
                              };
                            }

                            return contentItem;
                          });
                          setContent(updatedContent);
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center">
              <Button type="submit" variant={"theme-blue"} className="px-16">
                Save Content
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </>
  );
}

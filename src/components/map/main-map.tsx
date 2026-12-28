"use client";
import { FC, Fragment, useEffect, useState } from "react";

import { Map, useMap } from "@vis.gl/react-google-maps";
import { MAP_ID } from "@/lib/constants";
import { CalendarResponse, MVRace } from "@/lib/types/misc";
import SummaryCard from "./summary-card";
import { groupByMonth, splitByRaceDate } from "@/lib/utils";
import MarkerWithInfoWindow from "./marker-with-infowindow";
import { Button, Tab, Tabs } from "@nextui-org/react";
import MapFilter from "./filter";
import RaceCard from "../cards/race-card";
import Container from "../shared/container";
import { useTranslations } from "next-intl";
import { FunnelIcon } from "@heroicons/react/24/outline";

const MainMap: FC<CalendarResponse> = ({ calendar, filter_options }) => {
  const t = useTranslations();
  const [data, setData] = useState<MVRace[]>(calendar);
  const mapRef: google.maps.Map | null = useMap();

  const [showFilter, setShowFilter] = useState(false);

  const [selectedRace, setSelectedRace] = useState<MVRace | null>(null);

  const [view, setView] = useState<"upcoming" | "past">("upcoming");
  const races = splitByRaceDate(data ?? []);
  const visibleRaces = races[view];

  const viewTabs = (
    <Tabs
      fullWidth
      color="primary"
      aria-label={`${t("map.upcoming")} / ${t("map.past")}`}
      selectedKey={view}
      onSelectionChange={(key) => {
        setView(key as "upcoming" | "past");
        setSelectedRace(null);
      }}
    >
      <Tab key="upcoming" title={`${t("map.upcoming")} (${races.upcoming.length})`} />
      <Tab key="past" title={`${t("map.past")} (${races.past.length})`} />
    </Tabs>
  );

  useEffect(() => {
    if (!selectedRace || !mapRef) return;
    mapRef?.panTo({
      lat: selectedRace.location_data.lat,
      lng: selectedRace.location_data.lng,
    });
  }, [
    mapRef,
    selectedRace,
    selectedRace?.location_data.lat,
    selectedRace?.location_data.lng,
  ]);
  const goToList = () => {
    const el = document.querySelector("#list-view");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };
  return (
    <div className="pt-24">
      <div className="flex h-[calc(100dvh-96px)] relative">
        <div className="hidden md:flex flex-col p-3 gap-2 absolute md:w-72 xl:w-80 md:max-h-[calc(100%-16px)] h-fit bg-white bg-opacity-40 backdrop-blur-sm  top-2 left-2 z-10 rounded-lg overflow-auto">
          <div className="shrink-0">{viewTabs}</div>
          {visibleRaces.length === 0 && (
            <p className="text-center">{t("common.noContent")}</p>
          )}
          {groupByMonth(visibleRaces).map((raceGroup) => {
            return (
              <Fragment key={raceGroup.key}>
                <h3 className="font-bold text-center text-lg">
                  {raceGroup.key}
                </h3>
                {raceGroup.items.map((race) => (
                  <SummaryCard
                    race={race}
                    key={race.id}
                    cardClick={(r) => setSelectedRace(r)}
                  />
                ))}
              </Fragment>
            );
          })}
        </div>
        <div className="absolute bottom-6 z-10 right-16 bg-primary text-white p-2 rounded-lg">
          {t("map.map.clickOnMarker")}
        </div>
        <div className="h-full w-full bg-gray-50 relative">
          <Map
            className="w-full h-full"
            defaultCenter={{ lat: 22.54992, lng: 0 }}
            defaultZoom={3}
            mapId={MAP_ID}
            streetViewControl={false}
            mapTypeControl={false}
            minZoom={2}
            onClick={() => setSelectedRace(null)}
            fullscreenControl={false}
          >
            {visibleRaces
              .filter((e) => !!e.location_data && !!e.location_data?.lat && !!e.location_data.lng)
              .map((race) => {
                if (!race.location_data?.lat || !race.location_data?.lng) {
                  console.error(race.title)
                  return null;
                }
                return (
                  <MarkerWithInfoWindow
                    selected={selectedRace?.id === race.id}
                    key={race.id}
                    race={race}
                    onClick={(race) => setSelectedRace(race)}
                    position={{
                      lat: race.location_data?.lat as number ?? 0,
                      lng: race.location_data?.lng as number ?? 0,
                    }}
                  />
                )
              })}
          </Map>
          <div className="flex items-center gap-2 absolute top-2 right-2 z-10">
            <Button
              className="md:hidden"
              variant="solid"
              color="danger"
              onPress={goToList}
            >
              {t("map.listView")}
            </Button>
            <Button
              color="primary"
              endContent={<FunnelIcon className="size-5" />}
              onPress={() => setShowFilter(true)}
            >
              {t("map.filter.filter")}
            </Button>
          </div>
        </div>
      </div>
      <Container className="py-20">
        <div id="list-view" className="scroll-mt-24 max-w-md mx-auto mb-8">
          {viewTabs}
        </div>
        {visibleRaces.length === 0 && (
          <p className="text-center">{t("common.noContent")}</p>
        )}
        <div className="flex flex-wrap gap-4">
          {visibleRaces.map((event) => (
            <div
              key={event.id}
              className="upcoming-card flex w-full md:w-[calc(50%-8px)] lg:w-[calc(33.33%-10px)] xl:w-[calc(25%-12px)] 2xl:w-[calc(20%-12.8px)]"
            >
              <RaceCard race={event} />
            </div>
          ))}
        </div>
      </Container>
      <MapFilter
        hide={() => setShowFilter(false)}
        filter_options={filter_options}
        update={(data: Array<MVRace>) => setData(data)}
        visible={showFilter}
      />
    </div>
  );
};

export default MainMap;

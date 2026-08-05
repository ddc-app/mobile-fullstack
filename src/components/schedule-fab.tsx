/**
 * The floating schedule toggle: a round blue button pinned to the bottom-right
 * that pops the compact MyCalendar above it. Native port of the website's
 * ScheduleFab (there it needs a portal to escape the page-enter transform;
 * here plain absolute positioning inside the screen root does the job).
 *
 * Rides on Explore and on the shift detail screen — `highlight` rings the days
 * being picked, so a clash with an existing booking is visible before the
 * student applies. Render it as the LAST child of the screen's root View so it
 * paints above the ScrollView.
 */
import { useRouter } from 'expo-router';
import { CalendarDays, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MyCalendar, type BookedDay } from '@/components/my-calendar';

export function ScheduleFab({
  bookings,
  highlight = [],
}: {
  bookings: Record<string, BookedDay[]>;
  highlight?: string[];
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <>
      {open && (
        // Tap anywhere else to close — the backdrop sits under the calendar
        // and the button, so both stay tappable.
        <Pressable className="absolute inset-0" onPress={() => setOpen(false)} />
      )}
      {open && (
        <View
          className="absolute right-5 w-80 max-w-[85%] shadow-xl"
          style={{ bottom: insets.bottom + 88 }}
        >
          <MyCalendar
            bookings={bookings}
            highlight={highlight}
            onOpen={() => {
              setOpen(false);
              router.push('/schedule');
            }}
          />
        </View>
      )}
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityLabel={open ? 'Close your schedule' : 'Your schedule'}
        className="absolute right-5 h-14 w-14 items-center justify-center rounded-full bg-blue-600 shadow-lg active:bg-blue-700"
        style={{ bottom: insets.bottom + 24 }}
      >
        {open ? <X size={22} color="#ffffff" /> : <CalendarDays size={22} color="#ffffff" />}
      </Pressable>
    </>
  );
}

/**
 * The app's dropdown filter: a pill trigger that opens a bottom-sheet list of
 * checkboxes. Native counterpart of the website's FilterDropdown (a floating
 * click-dropdown) — on a phone the sheet is the idiom, but the contract is the
 * same: empty selection means "All", and the trigger summarizes the picks.
 * Shared by Explore, the Schedule calendar, and the mentor directory.
 */
import { Check, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';

export function FilterSheet({
  label,
  options,
  selected,
  onToggle,
  onClear,
  emptyNote = 'Nothing here yet.',
}: {
  label: string;
  options: { id: string; name: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  onClear: () => void;
  emptyNote?: string;
}) {
  const [open, setOpen] = useState(false);
  const summary =
    selected.length === 0
      ? 'All'
      : selected.length <= 2
        ? selected.map((id) => options.find((o) => o.id === id)?.name ?? id).join(', ')
        : `${selected.length} selected`;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        className={`flex-row items-center gap-1.5 rounded-full px-4 py-2 ${selected.length > 0 ? 'bg-blue-600' : 'bg-gray-100 dark:bg-slate-800'}`}
      >
        <Text className={`text-xs font-bold ${selected.length > 0 ? 'text-white' : 'text-gray-700 dark:text-slate-300'}`}>
          {label}: {summary}
        </Text>
        <ChevronDown size={13} color={selected.length > 0 ? '#ffffff' : '#374151'} />
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setOpen(false)}>
          <Pressable
            className="rounded-t-3xl bg-white p-4 pb-8 dark:bg-slate-900"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="text-sm font-extrabold text-gray-900 dark:text-slate-100">{label}</Text>
              <Pressable onPress={onClear}>
                <Text className="text-xs font-bold text-blue-600 dark:text-blue-400">
                  All {label.toLowerCase()}
                </Text>
              </Pressable>
            </View>
            {options.length === 0 && (
              <Text className="px-2 py-2.5 text-sm text-gray-500 dark:text-slate-400">{emptyNote}</Text>
            )}
            {options.map((o) => {
              const on = selected.includes(o.id);
              return (
                <Pressable
                  key={o.id}
                  onPress={() => onToggle(o.id)}
                  className="flex-row items-center gap-3 rounded-xl px-2 py-2.5 active:bg-gray-50 dark:active:bg-slate-800"
                >
                  <View
                    className={`h-5 w-5 items-center justify-center rounded-md border-2 ${on ? 'border-blue-600 bg-blue-600' : 'border-gray-300 dark:border-slate-600'}`}
                  >
                    {on && <Check size={13} color="#ffffff" />}
                  </View>
                  <Text className="text-sm text-gray-700 dark:text-slate-300">{o.name}</Text>
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

/** Toggle helper shared by every screen that keeps `string[]` filter state. */
export const toggleIn =
  (set: (fn: (s: string[]) => string[]) => void) =>
  (id: string) =>
    set((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

// Design: project/M47 Athlete Chat.dc.html
import { faTime } from '@baseline/core';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LIVE } from '../api/config';
import { sendTyping } from '../api/realtime';
import { ATHLETE, chat, profile, type ChatItem } from '../data/athlete';
import { chatMeta, markChatRead, sendChat } from '../data/live';
import { useNav } from '../navigation/types';
import { fontFamily, useTheme } from '../theme';
import { Icon, IconButton, MobileHeader, Txt } from '../ui';

export function ChatScreen() {
  const nav = useNav();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { msgs } = chat.use();
  profile.use(); // coach name (ATHLETE) in live mode
  const [draft, setDraft] = useState('');
  const [attach, setAttach] = useState<string | null>(null);
  const asset = useRef<ImagePicker.ImagePickerAsset | null>(null);
  const [mockTyping, setTyping] = useState(false);
  const meta = chatMeta.use();
  const typing = LIVE ? meta.typing : mockTyping;
  const [sending, setSending] = useState(false);
  // Live: opening the chat (and each new coach message while open) marks the thread read.
  useEffect(() => {
    void markChatRead();
  }, [msgs.length]);
  const lastMine = LIVE ? msgs.reduce((k, m, i) => ('from' in m && m.from === 'a' ? i : k), -1) : -1;
  const scroll = useRef<ScrollView>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const send = async () => {
    const t = draft.trim();
    if (!t && !attach) return;
    if (LIVE) {
      setSending(true);
      const ok = await sendChat(t, asset.current ? { image: asset.current } : {});
      setSending(false);
      if (!ok) return;
      setDraft('');
      setAttach(null);
      asset.current = null;
      return;
    }
    const m: ChatItem = { from: 'a', t, at: faTime(new Date()), ...(attach ? { file: attach } : {}) };
    chat.set((s) => ({ msgs: [...s.msgs, ...(s.msgs.some((x) => 'd' in x && x.d === 'امروز') ? [] : [{ d: 'امروز' }]), m] }));
    setDraft('');
    setAttach(null);
    // TODO(backend): real messaging; the mock coach acknowledges after a moment.
    timers.current.push(setTimeout(() => setTyping(true), 1000));
    timers.current.push(
      setTimeout(() => {
        setTyping(false);
        chat.set((s) => ({ msgs: [...s.msgs, { from: 'c', t: 'دریافت شد 👍 بعد از تمرین جزئیاتش رو بررسی می‌کنم.', at: faTime(new Date()) }] }));
      }, 2800),
    );
  };
  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (res.canceled || !res.assets[0]) return;
    asset.current = res.assets[0];
    setAttach(res.assets[0].fileName ?? 'عکس');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.background }}>
      <MobileHeader title={'مربی · ' + ATHLETE.coach} back="خانه" onBack={() => nav.goBack()} />
      <View style={{ paddingVertical: 6, paddingHorizontal: 16, backgroundColor: c.surface, borderBottomWidth: 1, borderBottomColor: c['border-subtle'] }}>
        <Txt size={12} lh={18} color="text-muted">
          معمولاً ظرف چند ساعت پاسخ می‌دهد · ساعات سکوت ۲۲ تا ۷
        </Txt>
      </View>
      <ScrollView ref={scroll} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })} contentContainerStyle={{ padding: 16, gap: 10 }}>
        {msgs.map((m, i) =>
          'd' in m ? (
            <View key={i} style={{ alignSelf: 'center', backgroundColor: c['surface-sunken'], paddingVertical: 2, paddingHorizontal: 10, borderRadius: 10 }}>
              <Txt size={11} lh={16} color="text-muted">
                {m.d}
              </Txt>
            </View>
          ) : (
            <View key={i} style={{ alignItems: m.from === 'a' ? 'flex-start' : 'flex-end', gap: 3 }}>
              <View
                style={{
                  maxWidth: 280,
                  paddingVertical: 9,
                  paddingHorizontal: 13,
                  gap: 6,
                  backgroundColor: m.from === 'a' ? c['brand-primary-subtle'] : c.surface,
                  borderWidth: 1,
                  borderColor: m.from === 'a' ? 'transparent' : c.border,
                  borderTopStartRadius: 14,
                  borderTopEndRadius: 14,
                  borderBottomStartRadius: m.from === 'a' ? 14 : 4,
                  borderBottomEndRadius: m.from === 'a' ? 4 : 14,
                }}
              >
                {m.ref ? (
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => nav.navigate('Tabs', { screen: 'Workout' })}
                    style={{
                      flexDirection: 'row',
                      gap: 8,
                      alignItems: 'center',
                      paddingVertical: 6,
                      paddingHorizontal: 8,
                      borderRadius: 8,
                      backgroundColor: c.surface,
                      borderWidth: 1,
                      borderColor: c['border-subtle'],
                    }}
                  >
                    <Icon name="dumbbell" size={16} />
                    <Txt size={12} lh={18} w={600}>
                      {m.ref}
                    </Txt>
                  </Pressable>
                ) : null}
                {m.file && /^(https?|blob|file):/.test(m.file) ? (
                  <Pressable accessibilityRole="imagebutton" accessibilityLabel="باز کردن پیوست" onPress={() => void Linking.openURL(m.file as string)}>
                    <Image source={{ uri: m.file }} style={{ width: 200, height: 150, borderRadius: 8, backgroundColor: c['surface-sunken'] }} resizeMode="cover" />
                  </Pressable>
                ) : m.file ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      gap: 8,
                      alignItems: 'center',
                      paddingVertical: 6,
                      paddingHorizontal: 8,
                      borderRadius: 8,
                      backgroundColor: c.surface,
                      borderWidth: 1,
                      borderColor: c['border-subtle'],
                    }}
                  >
                    <Icon name="image" size={16} />
                    <Txt size={12} lh={18} numberOfLines={1}>
                      {m.file}
                    </Txt>
                  </View>
                ) : null}
                {m.t ? (
                  <Txt size={14} lh={23}>
                    {m.t}
                  </Txt>
                ) : null}
              </View>
              <Txt size={11} lh={16} color="text-muted" style={{ paddingHorizontal: 4 }}>
                {(m.from === 'a' ? 'تو · ' : 'مربی · ') + m.at + (i === lastMine && meta.lastRead ? ' · دیده شد' : '')}
              </Txt>
            </View>
          ),
        )}
        {typing ? (
          <Txt size={12} lh={18} color="text-muted" style={{ alignSelf: 'flex-end' }}>
            مربی در حال نوشتن…
          </Txt>
        ) : null}
      </ScrollView>
      <View
        style={{
          paddingTop: 10,
          paddingHorizontal: 12,
          paddingBottom: Math.max(insets.bottom, 14),
          backgroundColor: c.surface,
          borderTopWidth: 1,
          borderTopColor: c.border,
          gap: 8,
        }}
      >
        {attach ? (
          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              alignItems: 'center',
              paddingVertical: 4,
              paddingHorizontal: 10,
              borderRadius: 8,
              backgroundColor: c['surface-sunken'],
              alignSelf: 'flex-start',
              maxWidth: '100%',
            }}
          >
            <Txt size={12} lh={18} numberOfLines={1}>
              {'فایل: ' + attach}
            </Txt>
            <Pressable accessibilityRole="button" accessibilityLabel="حذف پیوست" onPress={() => setAttach(null)} hitSlop={8}>
              <Icon name="x" size={14} color="text-muted" />
            </Pressable>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-end' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="پیوست عکس"
            onPress={pick}
            style={{ width: 44, height: 44, borderWidth: 1, borderColor: c.border, borderRadius: 6, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="image" size={20} />
          </Pressable>
          <TextInput
            accessibilityLabel="پیام به مربی"
            value={draft}
            onChangeText={(v) => {
              setDraft(v);
              if (LIVE && v) sendTyping();
            }}
            placeholder="پیام به مربی…"
            placeholderTextColor={c['text-muted']}
            multiline
            numberOfLines={1}
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: 44,
              maxHeight: 110,
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderWidth: 1,
              borderColor: c.border,
              borderRadius: 6,
              fontFamily: fontFamily[400],
              fontSize: 14,
              lineHeight: 22,
              color: c['text-primary'],
              backgroundColor: c.surface,
              writingDirection: 'rtl',
            }}
          />
          <IconButton icon="send" label="ارسال" variant="primary" size="lg" disabled={sending || (!draft.trim() && !attach)} onPress={() => void send()} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

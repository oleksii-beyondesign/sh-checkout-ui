import React, { useEffect, useState } from 'react';
import {
  reactExtension,
  Image,
  useApi,
  useSettings,
  InlineLayout,
  InlineStack,
  BlockLayout,
  Grid,
  Text,
  View,
  useAttributeValues
} from '@shopify/ui-extensions-react/checkout';

export default reactExtension('purchase.checkout.shipping-option-list.render-before', () => <Extension />);

function Extension() {
  const [groupInfoCheckoutUITest] = useAttributeValues(['groupInfoCheckoutUITest']);

  try {
    if (!groupInfoCheckoutUITest) return;
    
    const groupInfoValue = Object.values(JSON.parse(groupInfoCheckoutUITest))[0];
    
    if (groupInfoValue !== 1 && groupInfoValue !== "1") return null;
    
  } catch (error) {
    console.error("Error parsing groupInfoCheckoutUITest:", error);
    return null;
  }
  
  const { storage } = useApi();
  const settings = useSettings();
  const hour = settings && settings.hour;
  const minute = settings && settings.minute;
  const second = settings && settings.second;
  const text = settings && settings.text;

  const [secondsLeft, setSecondsLeft] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function initTimer() {
      const stored = await storage.read('countdownTimer');
      if (!mounted) return;

      if (stored !== null) {
        const prev = parseInt(stored, 10);
        setSecondsLeft(isNaN(prev) ? 0 : prev);
      } else {
        const h = isNum(hour) ? Number(hour) : 0;
        const m = isNum(minute) ? Number(minute) : 0;
        const s = isNum(second) ? Number(second) : 0;
        const total = h * 3600 + m * 60 + s;
        await storage.write('countdownTimer', total);
        if (mounted) setSecondsLeft(total);
      }
    }

    initTimer().catch(console.error);

    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev === null) return null;
        const next = Math.max(prev - 1, 0);
        storage.write('countdownTimer', next).catch(console.error);
        return next;
      });
    }, 1000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [storage, hour, minute, second]);

  if (secondsLeft === null || secondsLeft <= 0) {
    return null;
  }

  const h = Math.floor(secondsLeft / 3600);
  const m = Math.floor((secondsLeft % 3600) / 60);
  const s = secondsLeft % 60;

  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');

  const lightGreenBackgroundSVG = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjRTdGMEVEIiByeD0iOCIvPjwvc3ZnPg==";

  return (
    <Grid overflow="hidden" rows={["0fr","auto"]} cornerRadius="base">
      <InlineLayout minInlineSize="700px" minBlockSize="500px">
        <Image source={lightGreenBackgroundSVG} />
      </InlineLayout>
      {/* Your green background content goes here */}
      <View padding="base">
        <InlineLayout spacing="base" cornerRadius="base" columns={['150px', 'fill']}>
          <InlineStack blockAlignment="center" spacing="extraTight">
            <ClockBlock>{hh}</ClockBlock>
            <Text appearance="success" emphasis="bold">:</Text>
            <ClockBlock>{mm}</ClockBlock>
            <Text appearance="success" emphasis="bold">:</Text>
            <ClockBlock>{ss}</ClockBlock>
          </InlineStack>
          <Announcement text={text} />
        </InlineLayout>
      </View>
    </Grid>
  );
}

// Rest of your component functions remain the same...
function ClockBlock({ children }) {
  return (
    <BlockLayout
      spacing="base"
      background="subdued"
      cornerRadius="base"
      inlineAlignment="center"
      blockAlignment="center"
      minBlockSize="40px"
      minInlineSize="40px"
    >
      <Text appearance="success" emphasis="bold">{children}</Text>
    </BlockLayout>
  );
}

function Announcement({ text }) {
  if (typeof text !== 'string') {
    return <Text size="small" appearance="subdued" />;
  }
  const parts = text.split(/<(\/?)b>/i);
  const nodes = [];
  let bold = false;

  parts.forEach((seg, idx) => {
    if (!seg.trim()) return;
    nodes.push(
      <Text key={idx} size="base" emphasis={bold ? 'bold' : 'none'}>
        {seg}
      </Text>
    );
    bold = !bold;
  });

  return <Text blockAlignment="center" spacing="none">{nodes}</Text>;
}

function isNum(val) {
  if (typeof val === 'number') return true;
  if (typeof val === 'string') {
    const n = parseFloat(val);
    return !isNaN(n) && String(n) === val;
  }
  return false;
}
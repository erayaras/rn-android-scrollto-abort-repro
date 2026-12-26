import { useRef, useState } from 'react';
import {
  Button,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// An animated scrollTo, and 60 ms later one without animation back to the top. The second call must
// win: the list belongs at 0. Every offset that `onScroll` reports is shown and logged.
const ANIMATED_TARGET = 600;
const SECOND_CALL_AFTER_MS = 60;
const RUN_LASTS_MS = 1000;

export default function App() {
  const list = useRef<ScrollViewInstance>(null);
  const offsets = useRef<string[]>([]);
  const [repaired, setRepaired] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const run = () => {
    offsets.current = [];
    list.current?.scrollTo({ y: ANIMATED_TARGET, animated: true });
    setTimeout(() => {
      offsets.current.push('| scrollTo(0) |');
      list.current?.scrollTo({ y: 0, animated: false });
    }, SECOND_CALL_AFTER_MS);
    setTimeout(() => {
      const result = `${
        repaired ? 'repaired' : 'as released'
      }: ${offsets.current.join(' ')}`;
      console.log(`[repro] ${result}`);
      setResults(all => [result, ...all]);
      list.current?.scrollTo({ y: 0, animated: false });
    }, RUN_LASTS_MS);
  };

  return (
    <View style={styles.page}>
      <Text style={styles.title}>
        {`scrollTo({ y: ${ANIMATED_TARGET}, animated: true }), then scrollTo({ y: 0, animated: false }) after ${SECOND_CALL_AFTER_MS} ms`}
      </Text>
      <Button
        title={`ScrollView: ${repaired ? 'repaired' : 'as released'}`}
        onPress={() => setRepaired(!repaired)}
      />
      <Button title="Run" onPress={run} />
      <ScrollView
        // The native side reads this name: see RepairedScrollView.kt.
        key={String(repaired)}
        nativeID={repaired ? 'repaired' : undefined}
        onScroll={event =>
          offsets.current.push(event.nativeEvent.contentOffset.y.toFixed(0))
        }
        ref={list}
        scrollEventThrottle={1}
        style={styles.list}
      >
        {Array.from({ length: 40 }, (_, row) => (
          <Text key={row} style={styles.row}>{`Row ${row}`}</Text>
        ))}
      </ScrollView>
      <ScrollView style={styles.results}>
        {results.map((result, index) => (
          <Text key={results.length - index} style={styles.result}>
            {result}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { borderColor: '#888', borderWidth: 1, flex: 1 },
  page: {
    backgroundColor: '#fff',
    flex: 1,
    gap: 8,
    paddingBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 56,
  },
  result: { color: '#000', fontSize: 12, paddingVertical: 4 },
  results: { flex: 1 },
  row: { color: '#000', fontSize: 18, height: 48, padding: 12 },
  title: { color: '#000', fontSize: 14 },
});

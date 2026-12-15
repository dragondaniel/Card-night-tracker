import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { X } from 'lucide-react-native';

export function ErrorBar({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <View style={styles.errorBar}>
      <Text style={styles.errorText}>{message}</Text>
      <TouchableOpacity onPress={onDismiss}>
        <X size={16} color="#FCA5A5" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  errorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#7F1D1D',
    borderRadius: 10,
  },
  errorText: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: '#FCA5A5',
    flex: 1,
  },
});

<template>
  <div class="tag-input">
    <div class="tags-list">
      <span
        v-for="(tag, index) in tags"
        :key="index"
        class="tag-item"
      >
        {{ tag }}
        <button class="tag-remove" @click="removeTag(index)">×</button>
      </span>
    </div>
    <input
      v-model="inputValue"
      type="text"
      class="tag-input-field"
      :placeholder="placeholder"
      @keydown.enter.prevent="addTag"
      @keydown.backspace="handleBackspace"
    >
  </div>
</template>

<script>
import { ref, watch } from 'vue'

export default {
  name: 'TagInput',
  props: {
    modelValue: {
      type: Array,
      default: () => []
    },
    placeholder: {
      type: String,
      default: '输入标签后按回车添加'
    }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const tags = ref([...props.modelValue])
    const inputValue = ref('')

    watch(() => props.modelValue, (newValue) => {
      tags.value = [...newValue]
    })

    const addTag = () => {
      const value = inputValue.value.trim()
      if (value && !tags.value.includes(value)) {
        tags.value.push(value)
        inputValue.value = ''
        emit('update:modelValue', tags.value)
      } else if (tags.value.includes(value)) {
        inputValue.value = ''
      }
    }

    const removeTag = (index) => {
      tags.value.splice(index, 1)
      emit('update:modelValue', tags.value)
    }

    const handleBackspace = () => {
      if (!inputValue.value && tags.value.length > 0) {
        tags.value.pop()
        emit('update:modelValue', tags.value)
      }
    }

    return {
      tags,
      inputValue,
      addTag,
      removeTag,
      handleBackspace
    }
  }
}
</script>

<style scoped>
.tag-input {
  border: 2px solid rgba(255, 224, 225, 0.5);
  border-radius: 12px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.85);
  transition: all 0.3s;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.tag-input:focus-within {
  border-color: #ffb6c1;
  box-shadow: 0 0 0 3px rgba(255, 182, 193, 0.15);
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  background: linear-gradient(135deg, rgba(255, 224, 225, 0.6) 0%, rgba(230, 243, 255, 0.6) 100%);
  border-radius: 16px;
  padding: 4px 12px;
  font-size: 0.9rem;
  color: #5a6b7f;
  display: flex;
  align-items: center;
  gap: 6px;
}

.tag-remove {
  background: none;
  border: none;
  color: #ff9eb5;
  cursor: pointer;
  font-size: 1.1rem;
  line-height: 1;
  padding: 0;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.tag-remove:hover {
  background: rgba(255, 182, 193, 0.2);
  transform: scale(1.1);
}

.tag-input-field {
  flex: 1;
  min-width: 150px;
  border: none;
  outline: none;
  background: transparent;
  font-size: 0.95rem;
  color: #5a6b7f;
  padding: 4px;
}

.tag-input-field::placeholder {
  color: #aab8c9;
}
</style>

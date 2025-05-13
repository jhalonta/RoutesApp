<script setup>
import { ref } from 'vue';

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  id: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'text'
  },
  placeholder: {
    type: String,
    default: ''
  },
  label: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    required: true
  },
  error: {
    type: String,
    default: ''
  },
  required: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue', 'toggle-visibility']);

const showPassword = ref(false);
const inputType = ref(props.type);

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value;
  inputType.value = showPassword.value ? 'text' : 'password';
  emit('toggle-visibility');
};

const updateValue = (event) => {
  emit('update:modelValue', event.target.value);
};

const isPasswordField = () => props.type === 'password';
</script>

<template>
  <div>
    <label :for="id" class="block text-sm font-medium text-[#C7B8E0] mb-1">{{ label }}</label>
    <div class="relative">
      <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <!-- Icono del email -->
        <svg v-if="icon === 'email'" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
        </svg>
        <!-- Icono de la contraseña -->
        <svg v-else-if="icon === 'password'" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <!-- Icono de usuario -->
        <svg v-else-if="icon === 'user'" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      </div>

      <input
          :id="id"
          :value="modelValue"
          @input="updateValue"
          :type="inputType"
          :placeholder="placeholder"
          class="w-full px-4 py-2.5 pl-10 bg-[#141822] border border-[#3A3E4D]/50 rounded-lg focus:ring-[#7F63A0] focus:border-[#7F63A0] text-[#E2E8F0] placeholder-[#6A7280] transition-all"
          :class="{'border-[#F4B740] bg-[#F4B740]/5': error}"
          :required="required"
      />

      <button
          v-if="isPasswordField()"
          type="button"
          @click="togglePasswordVisibility"
          class="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7F63A0] hover:text-[#C7B8E0]"
      >
        <svg v-if="!showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
        </svg>
      </button>
    </div>
    <p v-if="error" class="mt-1 text-xs text-[#F4B740]">{{ error }}</p>
  </div>
</template>

<style scoped>

</style>
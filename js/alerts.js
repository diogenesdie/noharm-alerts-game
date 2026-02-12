export const AlertLevel = {
    HIGH: { id: 'high', label: 'Alto Risco', color: '#ff4d4d', penalty: 1 }, // Lose 1 life
    MEDIUM: { id: 'medium', label: 'Médio Risco', color: '#ffa500', penalty: 0.5 }, // Lose 0.5 life
    LOW: { id: 'low', label: 'Baixo Risco', color: '#ffff00', penalty: 0 } // Lose 0 lives, but -25 points
};

export const AlertType = {
    ALLERGY: { 
        id: 'allergy', 
        name: 'Alergia', 
        level: AlertLevel.HIGH,
        description: 'Paciente alérgico recebe medicamento proibido ou com reação cruzada.'
    },
    MAX_DOSE: { 
        id: 'max_dose', 
        name: 'Dose Máxima', 
        level: AlertLevel.HIGH,
        description: 'Dose prescrita excede o limite diário seguro.'
    },
    INTERACTION_GRAVE: { 
        id: 'interaction_grave', 
        name: 'Interação Grave', 
        level: AlertLevel.MEDIUM,
        description: 'Associação de medicamentos com risco severo ao paciente.'
    },
    DUPLICITY_MEDICAMENTS: { 
        id: 'duplicity_medicaments', 
        name: 'Duplicidade Medicamentosa', 
        level: AlertLevel.MEDIUM,
        description: 'Mesmo princípio ativo prescrito múltiplas vezes.'
    },
    DUPLICITY_THERAPEUTIC: { 
        id: 'duplicity_therapeutic', 
        name: 'Duplicidade Terapêutica', 
        level: AlertLevel.MEDIUM, // Providing varied levels as per request
        description: 'Medicamentos da mesma classe terapêutica sem necessidade.'
    },
    MPI_ELDERLY: { 
        id: 'mpi_elderly', 
        name: 'MPI - Idoso', 
        level: AlertLevel.LOW,
        description: 'Medicamento Potencialmente Inapropriado para Idosos.'
    },
    PREGNANT_X: { 
        id: 'pregnant_x', 
        name: 'Gestante Categoria X', 
        level: AlertLevel.HIGH,
        description: 'Risco fetal comprovado. Contraindicado na gravidez.'
    },
    TUBE_CONTRAINDICATION: { 
        id: 'tube_contraindication', 
        name: 'Sonda Contraindicada', 
        level: AlertLevel.HIGH,
        description: 'Medicamento não pode ser triturado ou administrado por sonda.'
    },
    INCOMPATIBILITY_Y: { 
        id: 'incompatibility_y', 
        name: 'Incompatibilidade em Y', 
        level: AlertLevel.LOW,
        description: 'Medicamentos incompatíveis fisicamente na mesma via.'
    },
    RENAL_DYSFUNCTION: { 
        id: 'renal_dysfunction', 
        name: 'Nefrotoxicidade', 
        level: AlertLevel.MEDIUM,
        description: 'Necessário ajuste de dose para função renal reduzida.'
    }
};

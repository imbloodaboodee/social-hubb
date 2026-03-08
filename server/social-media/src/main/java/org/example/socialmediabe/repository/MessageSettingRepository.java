package org.example.socialmediabe.repository;

import org.example.socialmediabe.entity.MessageSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.CrudRepository;

public interface MessageSettingRepository extends JpaRepository<MessageSetting, Long> {
}
